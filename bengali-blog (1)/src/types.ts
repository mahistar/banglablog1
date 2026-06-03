export interface ICategory {
  _id: string;
  name: string;
  slug: string;
}

export interface IPost {
  _id: string;
  title: string;
  slug: string;
  content: string;
  thumbnail: string;
  category: ICategory;
  tags: string[];
  views: number;
  createdAt: string;
}
