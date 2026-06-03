import bcrypt from 'bcryptjs';
import { Category } from '../models/Category';
import { Admin } from '../models/Admin';
import { Post } from '../models/Post';

export async function seedDatabase(): Promise<void> {
  try {
    // 1. Seed Categories if empty
    const categoryCount = await Category.countDocuments();
    let seededCategories: any[] = [];
    
    if (categoryCount === 0) {
      console.log('🌱 Database has no categories. Seeding default Bengali categories...');
      
      const defaultCategories = [
        { name: 'বিজ্ঞান ও প্রযুক্তি (Science & Tech)', slug: 'science-tech' },
        { name: 'ভ্রমণ ও পর্যটন (Travel & Tourism)', slug: 'travel-tourism' },
        { name: 'লাইফস্টাইল (Lifestyle)', slug: 'lifestyle' },
        { name: 'সাহিত্য ও সংস্কৃতি (Literature & Culture)', slug: 'literature-culture' }
      ];

      for (const cat of defaultCategories) {
        const createdCat = await Category.create(cat);
        seededCategories.push(createdCat);
      }
      console.log(`✅ Seeded ${seededCategories.length} categories.`);
    } else {
      // Retrieve existing categories for post seeding
      seededCategories = await Category.find();
    }

    // 2. Seed Admin if empty
    const adminCount = await Admin.countDocuments();
    if (adminCount === 0) {
      console.log('🌱 Database has no admin user. Seeding default credentials...');
      
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('adminpassword', salt);
      
      await Admin.create({
        username: 'admin',
        password: hashedPassword
      });
      
      console.log('====================================================');
      console.log('👤 ADMIN ACCOUNT SEEDED SUCCESSFULLY!');
      console.log('👉 Username: admin');
      console.log('👉 Password: adminpassword');
      console.log('====================================================');
    }

    // 3. Seed sample Bengali Blog Post if empty
    const postCount = await Post.countDocuments();
    if (postCount === 0 && seededCategories.length > 0) {
      console.log('🌱 Database has no posts. Seeding a sample article...');
      
      // Target a category like Science & Tech
      const targetCategory = seededCategories.find(c => c.slug === 'science-tech') || seededCategories[0];
      
      const samplePost = {
        title: 'কৃত্রিম বুদ্ধিমত্তা এবং বাঙালি সমাজের ভবিষ্যৎ',
        slug: 'artificial-intelligence-and-bengali-future',
        content: `
          <p>আজকের বিশ্বে কৃত্রিম বুদ্ধিমত্তা (Artificial Intelligence) বা এআই আমাদের দৈনন্দিন জীবনের একটি অবিচ্ছেদ্য অংশ হয়ে দাঁড়িয়েছে। চ্যাটজিপিটি থেকে শুরু করে স্বয়ংক্রিয় গাড়ি—প্রযুক্তির এই জয়যাত্রা আমাদের প্রতিটি সেক্টরকে প্রভাবিত করছে। কিন্তু প্রশ্ন হলো, বাঙালি সমাজে এর প্রভাব কেমন হবে?</p>
          
          <h3>শিক্ষাক্ষেত্রে এআই এর ভূমিকা</h3>
          <p>আমাদের দেশের শিক্ষাপ্রতিষ্ঠানগুলোতে এআই চালিত শিক্ষা ব্যবস্থা একটি আমূল পরিবর্তন নিয়ে আসতে পারে। প্রতিটি শিক্ষার্থীর মেধা এবং শেখার গতির ওপর ভিত্তি করে কাস্টমাইজড কারিকুলাম তৈরি করা এখন অতি সহজ। তবে এর ফলে ডিজিটাল বিভাজন (digital divide) অবসান করা অত্যন্ত জরুরি।</p>
          
          <h3>ভাষার ব্যবধান দূরীকরণ</h3>
          <p>বাংলা ভাষায় এআই প্রযুক্তির প্রসার আরেকটি দারুণ আশার আলো। গুগল অনুবাদ বা আধুনিক ভাষা মডেলগুলোর মাধ্যমে বাংলা ভাষার কনটেন্ট তৈরি, অনুবাদ এবং কনটেন্ট মডারেশন দ্রুত ও নিখুঁত হচ্ছে। এটি আমাদের ইউনিকোড ভিত্তিক বাংলা কনটেন্ট রাইটিং সেক্টরকে বহুদূর এগিয়ে নিয়ে যাবে।</p>
          
          <h3>চ্যালেঞ্জ ও উপসংহার</h3>
          <p>যদিও প্রযুক্তির বহু ইতিবাচক দিক রয়েছে, তবুও কর্মসংস্থান হ্রাস পাওয়া এবং ভুল তথ্যের বিস্তার বড় রকমের চ্যালেঞ্জ তৈরি করে। প্রযুক্তির সঠিক ব্যবহার নিশ্চিত এবং উপযুক্ত দক্ষতার উন্নয়ন ঘটানোর মাধ্যমেই আমরা একটি ডিজিটাল সমৃদ্ধ বাঙালি সমাজ গড়ে তুলতে পারি।</p>
        `,
        thumbnail: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
        category: targetCategory._id,
        tags: ['প্রযুক্তি', 'কৃত্রিম বুদ্ধিমত্তা', 'ভবিষ্যৎ'],
        views: 42
      };

      await Post.create(samplePost);
      console.log('✅ Sample Bengali blog post seeded successfully.');
    }
  } catch (error) {
    console.error('❌ Failed to seed database:', error instanceof Error ? error.message : error);
  }
}
