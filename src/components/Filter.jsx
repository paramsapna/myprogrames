import React from 'react'
import $ from "jquery"
import getData from '../../getData';

 function Filter(props) {

    //const category = await getData('https://fakestoreapi.com/products/categories');
        

   async function filterPrice() {

        const products = await getData('https://fakestoreapi.com/products');
        
       

        let startPrice = $(".startPrice").val();
        let endPrice = $(".endPrice").val();
        let category = $(".ecom-categories").val();

         const filterProduct = products.filter((product) => {

            if(category != '')
            return (parseInt(product.price) >= parseInt(startPrice) && parseInt(product.price) < parseInt(endPrice)) && product.category == category
        else
        return (parseInt(product.price) >= parseInt(startPrice) && parseInt(product.price) < parseInt(endPrice)) 


         }) 

         console.log(filterProduct)
         props.updateProducts(filterProduct)

       

    }
  return (
    <div className='w-[20%] border border-2 border-gray-400 text-center mt-5'>
        <div className='font-bold text-lg'>Category FIlter:</div>
            <select name="" id="" className='w-[90%]  border border-2 border-gray-400 ecom-categories' onChange={filterPrice}>
                <option value="">All products</option>
                {
                    props.updatecategory.map((cat) => (
                        <option value={cat}>{cat}</option>

                    ))
                }

            </select>
            <div className='w-full'> 
                <span className='font-bold text-lg'>From Price</span>
                <select name="" id="" className='w-[90%] startPrice border border-2 border-gray-400 ' onChange={filterPrice}>
                    
                    <option value="0">$0.00</option>
                    <option value="50">$50.00</option>
                    <option value="100">$100.00</option>
                    <option value="150">$150.00</option>
                    <option value="200">$200.00</option>
                    <option value="300">$300.00</option>
                    <option value="400">$400.00</option>
                </select>
            </div>
            <div className='w-full'>
                <span className='font-bold text-lg'>To Price</span>
                <select name="" id="" className='w-[90%] endPrice border border-2 border-gray-400' onChange={filterPrice}>
                    <option value="9999">Any Price</option>
                    <option value="0">$0.00</option>
                    <option value="500">$50.00</option>
                    <option value="100">$100.00</option>
                    <option value="150">$150.00</option>
                    <option value="200">$200.00</option>
                    <option value="300">$300.00</option>
                    <option value="400">$400.00</option>
                </select>
            </div>
        
      
    </div>
  )
}

export default Filter
