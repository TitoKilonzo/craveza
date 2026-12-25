import './env.js';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import bcrypt from 'bcryptjs';
import { pool } from './store.js';

if (!pool) {
  console.log('DATABASE_URL is not configured. The API will use its in-memory demo catalogue; no seed is required.');
  process.exit(0);
}

const categories = [
  ['Burgers','burgers',1], ['Pizza','pizza',2], ['Mains','mains',3], ['Sides','sides',4], ['Desserts','desserts',5], ['Drinks','drinks',6]
] as const;
const products = [
  ['Craveza Signature Burger','the-ember-burger','Smoky grilled beef, mature cheddar, caramelised onion, crisp lettuce and our signature Craveza sauce.','Burgers',850,'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85','Bestseller',true,18,4.9,128],
  ['Double Smoke Stack','double-smoke-stack','Two flame-seared patties, smoked cheese, pickles and smoky house relish.','Burgers',1190,'https://images.unsplash.com/photo-1553979459-d2229ba7433a?auto=format&fit=crop&w=900&q=85','For the hungry',true,20,4.8,86],
  ['Garden Margherita','garden-margherita','Slow-fermented crust, tomato sugo, mozzarella, basil and extra virgin olive oil.','Pizza',1050,'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=85','Vegetarian',true,22,4.7,73],
  ['Firehouse Pepperoni','firehouse-pepperoni','A generous layer of pepperoni, mozzarella and a little chilli honey on a crisp crust.','Pizza',1350,'https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?auto=format&fit=crop&w=900&q=85','Popular',false,24,4.8,61],
  ['Coastal Chicken Biryani','coastal-chicken-biryani','Fragrant basmati rice, warmly spiced chicken, kachumbari and a cooling yoghurt dip.','Mains',780,'https://images.unsplash.com/photo-1563379091339-03246963d96c?auto=format&fit=crop&w=900&q=85','Kenyan favourite',true,25,4.9,152],
  ['Crispy Buttermilk Chicken','crispy-buttermilk-chicken','Crunchy, juicy chicken pieces with seasoned fries and a house-made dip.','Mains',920,'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=900&q=85',"Chef's pick",true,20,4.8,94],
  ['Truffle Parmesan Fries','truffle-parmesan-fries','Golden hand-cut fries tossed with parmesan, herbs and a light truffle drizzle.','Sides',390,'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=900&q=85',null,false,12,4.7,47],
  ['Avocado Garden Bowl','avocado-garden-bowl','Avocado, cherry tomatoes, mixed greens, cucumber and citrus herb dressing.','Sides',540,'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=85','Fresh',false,10,4.6,38],
  ['Classic Cheesecake','classic-cheesecake','Silky vanilla cheesecake on a buttery biscuit base with berry compote.','Desserts',460,'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=900&q=85',null,true,5,4.9,58],
  ['Warm Chocolate Fondant','warm-chocolate-fondant','Dark chocolate cake with a soft molten centre, served warm.','Desserts',520,'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=85','Indulgent',false,8,4.8,42],
  ['Fresh Passion Cooler','fresh-passion-cooler','Fresh passion fruit, a squeeze of lime and just the right amount of sparkle.','Drinks',260,'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=900&q=85','Refreshing',false,4,4.7,31],
  ['Craveza House Combo','ember-house-combo','Our signature Craveza Signature Burger with golden fries and a chilled passion cooler. The little feast that makes a big moment.','Mains',1190,'https://images.unsplash.com/photo-1571091718767-18b5b1457add?auto=format&fit=crop&w=900&q=85','Combo deal',true,22,4.9,64],
  ['Salted Caramel Shake','salted-caramel-shake','Thick vanilla bean milkshake, salted caramel and whipped cream.','Drinks',420,'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=900&q=85',null,false,5,4.8,27]
] as const;

try {
  const schema = await readFile(resolve(process.cwd(), '../../database/schema.sql'), 'utf8');
  await pool.query(schema);
  for (const [name,slug,sort] of categories) {
    await pool.query(`INSERT INTO categories(name,slug,sort_order) VALUES($1,$2,$3) ON CONFLICT(slug) DO UPDATE SET name=EXCLUDED.name,sort_order=EXCLUDED.sort_order`,[name,slug,sort]);
  }
  for (const p of products) {
    const [name,slug,description,category,price,image,badge,featured,prep,rating,reviews] = p;
    await pool.query(`INSERT INTO products(name,slug,description,category_id,price_kes,image_url,badge,is_featured,is_available,prep_minutes,rating,review_count) SELECT $1,$2,$3,id,$4,$5,$6,$7,TRUE,$8,$9,$10 FROM categories WHERE slug=$11 ON CONFLICT(slug) DO UPDATE SET name=EXCLUDED.name,description=EXCLUDED.description,price_kes=EXCLUDED.price_kes,image_url=EXCLUDED.image_url,badge=EXCLUDED.badge,is_featured=EXCLUDED.is_featured,is_available=TRUE,prep_minutes=EXCLUDED.prep_minutes,rating=EXCLUDED.rating,review_count=EXCLUDED.review_count`,[name,slug,description,price,image,badge,featured,prep,rating,reviews,category.toLowerCase()]);
  }
  await pool.query(`UPDATE coupons SET is_active=FALSE WHERE code='EMBER10'`);
  await pool.query(`INSERT INTO coupons(code,discount_type,discount_value,min_order_kes,max_discount_kes,is_active) VALUES('CRAVEZA10','percent',10,1000,500,TRUE) ON CONFLICT(code) DO UPDATE SET is_active=TRUE`);
  const email = (process.env.ADMIN_EMAIL || 'admin@craveza.co.ke').toLowerCase();
  const password = process.env.ADMIN_PASSWORD || 'ChangeThisBeforeDeployment123!';
  const hash = await bcrypt.hash(password, 12);
  await pool.query(`INSERT INTO users(name,email,password_hash,role) VALUES('Craveza Admin',$1,$2,'admin') ON CONFLICT(email) DO UPDATE SET name=EXCLUDED.name,password_hash=EXCLUDED.password_hash,role='admin',is_active=TRUE`,[email,hash]);
  console.log(`Seed complete. Admin: ${email}. Change the password before deploying.`);
} catch (error) {
  console.error('Database seed failed:',error);
  process.exitCode = 1;
} finally { await pool.end(); }
