import { useEffect, useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import Header from './components/Header'
import Filter from './components/Filter'
import Products from './components/Products'
import getData from '../getData'
import Fetchdata from './components/Fetchdata'
import News from './components/News'

function App() {
  
  const [product, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [news, setNews] = useState([]);
  //Tabs State variables
  const [showproduct, setShowProducts] = useState('tabsshowproduct');
  const [shownews, setShowNews] = useState('tabshidenew');

  async function getProducts() {
  const products = await getData('https://fakestoreapi.com/products');
  setProducts(products)

  const category = await getData('https://fakestoreapi.com/products/categories');
  setCategories(category)

  const newtoday = await getData('https://newsapi.org/v2/everything?q=india&from=2025-02-02&sortBy=publishedAt&apiKey=245d8c1448934875b7bf5158788d8cc7');
  setNews(newtoday.articles)


}


  useEffect( () => {
    getProducts();
  },[])

  

  return (
    <>
      <Header/>
      <Fetchdata producttab={showproduct} newstab={shownews} setShowProducts={setShowProducts} setShowNews={setShowNews}/>
      <div className={showproduct == 'tabsshowproduct' ? 'block' : 'hidden'}>
      <div className='flex flex-wrap text-center gap-[5%] '>
      
        <Filter updateProducts={setProducts} updatecategory={categories}/>
        <Products products={product} updateProducts={setProducts}/>
      </div>
      </div>
      <div className={shownews == 'tabsshownew' ? 'block' : 'hidden'}>
        
        <News new={news} updatesetNews={setNews}/>
      </div>
    </>
  )
}

export default App
