import fs from 'fs';
import path from 'path';

class MiniMongooseQuery<T> {
  private items: T[];
  private isFindOne: boolean = false;
  private populates: string[] = [];
  private sortField: string | null = null;
  private sortOrder: 'asc' | 'desc' = 'desc';
  private skipVal: number = 0;
  private limitVal: number | null = null;

  constructor(items: T[], isFindOne: boolean = false) {
    this.items = [...items];
    this.isFindOne = isFindOne;
  }

  populate(field: string): this {
    this.populates.push(field);
    return this;
  }

  sort(sortObj: any): this {
    if (sortObj && typeof sortObj === 'object') {
      const keys = Object.keys(sortObj);
      if (keys.length > 0) {
        this.sortField = keys[0];
        const val = sortObj[keys[0]];
        this.sortOrder = (val === -1 || val === 'desc' || val === 'descending') ? 'desc' : 'asc';
      }
    }
    return this;
  }

  skip(val: number): this {
    this.skipVal = val;
    return this;
  }

  limit(val: number): this {
    this.limitVal = val;
    return this;
  }

  async exec(): Promise<any> {
    let result = [...this.items];

    // Sorting
    if (this.sortField) {
      const field = this.sortField;
      const order = this.sortOrder === 'desc' ? -1 : 1;
      result.sort((a: any, b: any) => {
        let valA = a[field];
        let valB = b[field];

        // Format Date comparisons if fields are Date strings or Date objects
        if (valA instanceof Date) valA = valA.getTime();
        if (valB instanceof Date) valB = valB.getTime();

        if (valA === valB) return 0;
        if (valA === undefined || valA === null) return 1;
        if (valB === undefined || valB === null) return -1;
        return valA < valB ? -1 * order : 1 * order;
      });
    }

    // Populate category reference if requested
    if (this.populates.includes('category')) {
      const categoriesFilePath = path.join(process.cwd(), 'data', 'categories.json');
      let categories: any[] = [];
      if (fs.existsSync(categoriesFilePath)) {
        try {
          categories = JSON.parse(fs.readFileSync(categoriesFilePath, 'utf-8'));
        } catch {}
      }

      result = result.map((item: any) => {
        if (item.category) {
          // item.category could be a string or object
          const categoryId = typeof item.category === 'object' ? (item.category._id || item.category) : item.category;
          const matchedCategory = categories.find(c => c._id === categoryId || c.slug === categoryId);
          if (matchedCategory) {
            return { ...item, category: matchedCategory };
          }
        }
        return item;
      });
    }

    // Paginate
    if (this.skipVal > 0) {
      result = result.slice(this.skipVal);
    }
    if (this.limitVal !== null) {
      result = result.slice(0, this.limitVal);
    }

    if (this.isFindOne) {
      return result.length > 0 ? result[0] : null;
    }

    return result;
  }

  // Thenable interface to allow direct awaiting of query instances
  then(onfulfilled?: (value: any) => any, onrejected?: (reason: any) => any): Promise<any> {
    return this.exec().then(onfulfilled, onrejected);
  }
}

export class MiniMongooseDocument<T> {
  [key: string]: any;
  private _model: MiniMongooseModel<any>;

  constructor(data: any, model: MiniMongooseModel<any>) {
    Object.assign(this, data);
    this._model = model;
  }

  async save(): Promise<this> {
    if (this._id) {
      const updated = await this._model.findByIdAndUpdate(this._id, this);
      Object.assign(this, updated);
    } else {
      const created = await this._model.create(this);
      Object.assign(this, created);
    }
    return this;
  }
}

export class MiniMongooseModel<T extends { _id?: string; createdAt?: Date; updatedAt?: Date }> {
  private collectionName: string;
  private filePath: string;

  constructor(collectionName: string) {
    this.collectionName = collectionName;
    const dataDir = path.join(process.cwd(), 'data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    this.filePath = path.join(dataDir, `${collectionName}.json`);
    if (!fs.existsSync(this.filePath)) {
      this.writeAll([]);
    }
  }

  private readAll(): T[] {
    try {
      if (!fs.existsSync(this.filePath)) return [];
      const content = fs.readFileSync(this.filePath, 'utf-8');
      const data = JSON.parse(content);
      return data.map((item: any) => {
        if (item.createdAt) item.createdAt = new Date(item.createdAt);
        if (item.updatedAt) item.updatedAt = new Date(item.updatedAt);
        return item;
      });
    } catch {
      return [];
    }
  }

  private writeAll(data: T[]): void {
    fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2), 'utf-8');
  }

  private generateId(): string {
    const chars = '0123456789abcdef';
    let id = '';
    for (let i = 0; i < 24; i++) {
      id += chars[Math.floor(Math.random() * 16)];
    }
    return id;
  }

  find(query: any = {}): MiniMongooseQuery<T> {
    let items = this.readAll();

    if (query && Object.keys(query).length > 0) {
      items = items.filter((item: any) => {
        for (const key of Object.keys(query)) {
          const queryVal = query[key];
          
          // Support regex mapping for search
          if (queryVal && typeof queryVal === 'object' && queryVal.$regex) {
            const regex = new RegExp(queryVal.$regex, queryVal.$options || 'i');
            if (!regex.test(item[key] || '')) return false;
          } else {
            if (item[key] !== queryVal) return false;
          }
        }
        return true;
      });
    }

    return new MiniMongooseQuery<T>(items, false);
  }

  findOne(query: any = {}): MiniMongooseQuery<T> {
    let items = this.readAll();

    if (query && Object.keys(query).length > 0) {
      items = items.filter((item: any) => {
        for (const key of Object.keys(query)) {
          const queryVal = query[key];
          
          if (queryVal && typeof queryVal === 'object' && queryVal.$regex) {
            const regex = new RegExp(queryVal.$regex, queryVal.$options || 'i');
            if (!regex.test(item[key] || '')) return false;
          } else {
            if (item[key] !== queryVal) return false;
          }
        }
        return true;
      });
    }

    return new MiniMongooseQuery<T>(items, true);
  }

  async findById(id: string): Promise<T | null> {
    const items = this.readAll();
    const item = items.find((i: any) => i._id === id);
    return item || null;
  }

  async create(data: any): Promise<T> {
    const items = this.readAll();
    const now = new Date();
    const _id = data._id || this.generateId();
    
    // Support category population preparation: make sure any object references collapse to ids
    const sanData = { ...data };
    if (sanData.category && typeof sanData.category === 'object' && sanData.category._id) {
      sanData.category = sanData.category._id;
    }

    const newItem = {
      _id,
      ...sanData,
      createdAt: now,
      updatedAt: now
    };

    items.push(newItem as any);
    this.writeAll(items);
    return newItem as any as T;
  }

  async findByIdAndUpdate(id: string, update: any, options: any = {}): Promise<T | null> {
    const items = this.readAll();
    const index = items.findIndex((i: any) => i._id === id);
    if (index === -1) return null;

    const current = items[index];
    const updatePayload = update.$set || update;
    
    // Support nested or general payload update
    const sanPayload = { ...updatePayload };
    if (sanPayload.category && typeof sanPayload.category === 'object' && sanPayload.category._id) {
      sanPayload.category = sanPayload.category._id;
    }

    const updated = {
      ...current,
      ...sanPayload,
      _id: id, // preserve original id
      updatedAt: new Date()
    };

    items[index] = updated as any;
    this.writeAll(items);
    return updated as any as T;
  }

  async findByIdAndDelete(id: string): Promise<T | null> {
    const items = this.readAll();
    const index = items.findIndex((i: any) => i._id === id);
    if (index === -1) return null;
    const removed = items[index];
    items.splice(index, 1);
    this.writeAll(items);
    return removed;
  }

  async countDocuments(query: any = {}): Promise<number> {
    const list = await this.find(query).exec();
    return list.length;
  }

  // Create document instances for new Instantiation pattern
  construct(data: any): MiniMongooseDocument<T> {
    return new MiniMongooseDocument<T>(data, this);
  }
}
