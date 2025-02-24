import React from 'react'

function News(props) {
  return (
    <div className='grid grid-cols-3 gap-3'>
        
      {
        props.new.map(News =>(

            <div className='  w-full border border-2 border-gray-400 rounded-2xl p-3 mt-3 '>
              <img src={News.urlToImage} className='h-[100px] m-auto'/>
              <p className='opacity-60  mt-2'>{News.title}</p>
              <p className='font-bold text-xl'>&#x24;{News.description}</p>
              
            </div>

        ))
      }
    </div>
  )
}

export default News
