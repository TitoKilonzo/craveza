export type Category = { id: string; name: string; slug: string; sortOrder: number };
export type Product = { id: string; name: string; slug: string; description: string; categoryId: string; categoryName: string; price: number; imageUrl: string; badge: string | null; isFeatured: boolean; isAvailable: boolean; stockQuantity: number | null; prepMinutes: number; rating: number; reviewCount: number };
export type CartLine = { product: Product; quantity: number };
export type User = { id: string; name: string; email: string; phone?: string | null; role: 'customer' | 'staff' | 'admin' };
export type CreatedOrder = { id: string; orderNumber: string; status: string; paymentMethod: string; total: number; subtotal: number; deliveryFee: number; serviceFee: number; discount: number; createdAt: string; items: Array<{ productName: string; quantity: number; unitPrice: number; lineTotal: number }> };

const fallbackCategories: Category[] = [
  { id:'cat-burgers',name:'Burgers',slug:'burgers',sortOrder:1 },{ id:'cat-pizza',name:'Pizza',slug:'pizza',sortOrder:2 },{ id:'cat-mains',name:'Mains',slug:'mains',sortOrder:3 },{ id:'cat-sides',name:'Sides',slug:'sides',sortOrder:4 },{ id:'cat-desserts',name:'Desserts',slug:'desserts',sortOrder:5 },{ id:'cat-drinks',name:'Drinks',slug:'drinks',sortOrder:6 }
];
const photo = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=85`;
const fallbackProducts: Product[] = [
  {id:'dish-ember-burger',name:'Craveza Signature Burger',slug:'the-ember-burger',description:'Smoky grilled beef, mature cheddar, caramelised onion, crisp lettuce and our signature Craveza sauce.',categoryId:'cat-burgers',categoryName:'Burgers',price:850,imageUrl:photo('photo-1568901346375-23c9450c58cd'),badge:'Bestseller',isFeatured:true,isAvailable:true,stockQuantity:null,prepMinutes:18,rating:4.9,reviewCount:128},
  {id:'dish-double-smoke',name:'Double Smoke Stack',slug:'double-smoke-stack',description:'Two flame-seared patties, smoked cheese, pickles and smoky house relish.',categoryId:'cat-burgers',categoryName:'Burgers',price:1190,imageUrl:photo('photo-1553979459-d2229ba7433a'),badge:'For the hungry',isFeatured:true,isAvailable:true,stockQuantity:null,prepMinutes:20,rating:4.8,reviewCount:86},
  {id:'dish-margherita',name:'Garden Margherita',slug:'garden-margherita',description:'Slow-fermented crust, tomato sugo, mozzarella, basil and extra virgin olive oil.',categoryId:'cat-pizza',categoryName:'Pizza',price:1050,imageUrl:photo('photo-1513104890138-7c749659a591'),badge:'Vegetarian',isFeatured:true,isAvailable:true,stockQuantity:null,prepMinutes:22,rating:4.7,reviewCount:73},
  {id:'dish-pepperoni',name:'Firehouse Pepperoni',slug:'firehouse-pepperoni',description:'A generous layer of pepperoni, mozzarella and a little chilli honey on a crisp crust.',categoryId:'cat-pizza',categoryName:'Pizza',price:1350,imageUrl:photo('photo-1571407970349-bc81e7e96d47'),badge:'Popular',isFeatured:false,isAvailable:true,stockQuantity:null,prepMinutes:24,rating:4.8,reviewCount:61},
  {id:'dish-biryani',name:'Coastal Chicken Biryani',slug:'coastal-chicken-biryani',description:'Fragrant basmati rice, warmly spiced chicken, kachumbari and a cooling yoghurt dip.',categoryId:'cat-mains',categoryName:'Mains',price:780,imageUrl:photo('photo-1563379091339-03246963d96c'),badge:'Kenyan favourite',isFeatured:true,isAvailable:true,stockQuantity:null,prepMinutes:25,rating:4.9,reviewCount:152},
  {id:'dish-crispy-chicken',name:'Crispy Buttermilk Chicken',slug:'crispy-buttermilk-chicken',description:'Crunchy, juicy chicken pieces with seasoned fries and a house-made dip.',categoryId:'cat-mains',categoryName:'Mains',price:920,imageUrl:photo('photo-1626082927389-6cd097cdc6ec'),badge:"Chef's pick",isFeatured:true,isAvailable:true,stockQuantity:null,prepMinutes:20,rating:4.8,reviewCount:94},
  {id:'dish-fries',name:'Truffle Parmesan Fries',slug:'truffle-parmesan-fries',description:'Golden hand-cut fries tossed with parmesan, herbs and a light truffle drizzle.',categoryId:'cat-sides',categoryName:'Sides',price:390,imageUrl:photo('photo-1573080496219-bb080dd4f877'),badge:null,isFeatured:false,isAvailable:true,stockQuantity:null,prepMinutes:12,rating:4.7,reviewCount:47},
  {id:'dish-salad',name:'Avocado Garden Bowl',slug:'avocado-garden-bowl',description:'Avocado, cherry tomatoes, mixed greens, cucumber and citrus herb dressing.',categoryId:'cat-sides',categoryName:'Sides',price:540,imageUrl:photo('photo-1512621776951-a57141f2eefd'),badge:'Fresh',isFeatured:false,isAvailable:true,stockQuantity:null,prepMinutes:10,rating:4.6,reviewCount:38},
  {id:'dish-cheesecake',name:'Classic Cheesecake',slug:'classic-cheesecake',description:'Silky vanilla cheesecake on a buttery biscuit base with berry compote.',categoryId:'cat-desserts',categoryName:'Desserts',price:460,imageUrl:photo('photo-1533134242443-d4fd215305ad'),badge:null,isFeatured:true,isAvailable:true,stockQuantity:null,prepMinutes:5,rating:4.9,reviewCount:58},
  {id:'dish-chocolate',name:'Warm Chocolate Fondant',slug:'warm-chocolate-fondant',description:'Dark chocolate cake with a soft molten centre, served warm.',categoryId:'cat-desserts',categoryName:'Desserts',price:520,imageUrl:photo('photo-1578985545062-69928b1d9587'),badge:'Indulgent',isFeatured:false,isAvailable:true,stockQuantity:null,prepMinutes:8,rating:4.8,reviewCount:42},
  {id:'dish-juice',name:'Fresh Passion Cooler',slug:'fresh-passion-cooler',description:'Fresh passion fruit, a squeeze of lime and just the right amount of sparkle.',categoryId:'cat-drinks',categoryName:'Drinks',price:260,imageUrl:photo('photo-1544145945-f90425340c7e'),badge:'Refreshing',isFeatured:false,isAvailable:true,stockQuantity:null,prepMinutes:4,rating:4.7,reviewCount:31},
  {id:'dish-combo',name:'Craveza House Combo',slug:'ember-house-combo',description:'Our signature Craveza Signature Burger with golden fries and a chilled passion cooler. The little feast that makes a big moment.',categoryId:'cat-mains',categoryName:'Mains',price:1190,imageUrl:photo('photo-1571091718767-18b5b1457add'),badge:'Combo deal',isFeatured:true,isAvailable:true,stockQuantity:null,prepMinutes:22,rating:4.9,reviewCount:64},
  {id:'dish-milkshake',name:'Salted Caramel Shake',slug:'salted-caramel-shake',description:'Thick vanilla bean milkshake, salted caramel and whipped cream.',categoryId:'cat-drinks',categoryName:'Drinks',price:420,imageUrl:photo('photo-1572490122747-3968b75cc699'),badge:null,isFeatured:false,isAvailable:true,stockQuantity:null,prepMinutes:5,rating:4.8,reviewCount:27}
];

const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
export class ApiError extends Error { status: number; constructor(message: string,status=500){super(message);this.status=status;} }
export async function apiRequest<T>(path: string, options: RequestInit = {}, token?: string | null): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData)) headers.set('Content-Type','application/json');
  if (token) headers.set('Authorization',`Bearer ${token}`);
  let response: Response;
  try { response = await fetch(`${API_BASE}${path}`,{...options,headers}); }
  catch { throw new ApiError('Could not reach the ordering service. Make sure the API is running.'); }
  const data = response.status === 204 ? null : await response.json().catch(()=>({message:'The server returned an unexpected response.'}));
  if (!response.ok) throw new ApiError(data?.message || 'Request failed.',response.status);
  return data as T;
}
export async function loadCatalog() {
  try { return await apiRequest<{categories:Category[];products:Product[]}>('/catalog'); }
  catch { return {categories:fallbackCategories,products:fallbackProducts}; }
}
export const formatKES = (amount: number) => new Intl.NumberFormat('en-KE',{style:'currency',currency:'KES',maximumFractionDigits:0}).format(amount);
