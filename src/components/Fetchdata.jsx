import React from 'react'

const Fetchdata = (props) => {

function handletab(flg) {
  if(flg == 2 ) {
    props.setShowNews('tabsshownew')
    props.setShowProducts('tabshideproduct')
  }else {
    props.setShowNews('tabshidenew')
    props.setShowProducts('tabsshowproduct')
  }
}

    
    
  return (
    <>
     <div className='text-2xl h-[50px] flex w-full mt-3 gap-5 cursor-pointer justify-center'>
        <div className={props.producttab} onClick={()=> handletab(1)}>Products</div>
        <div className={props.newstab} onClick={()=> handletab(2)}>News</div>
        

     </div>
    </>
  )
}

export default Fetchdata
