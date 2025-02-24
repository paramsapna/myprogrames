import React from 'react'

function Products(props) {
  return (
    <div className=' grid md:grid-cols-4 md:grid-cols-2 w-[75%] mt-5 gap-3'>
      { 
      props.products.map( product =>(
          
            <div className='w-full border border-2 border-gray-400 rounded-2xl p-3 mt-3 '>
              <img src={product.image} className='h-[100px] m-auto'/>
              <p className='opacity-60  mt-2'>{product.title}</p>
              <p className='font-bold text-xl'>&#x24;{product.price}</p>
              <p className='opacity-60 mb-4 mt-3'>Free delivery</p>
              <button className='rounded-3xl w-[100px] h-[40px] bg-green-400 text-white font-bold text-xl '>*{product.rating.rate}</button> <span>{product.rating.count} Reviews</span>
            </div>
            
          ))
          }

          
        </div>
  )
}

export default Products
