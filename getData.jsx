import React,{ useEffect, useState} from 'react'

const getData = async (url) => {

    async function fetchData() {

        let result = await fetch(url);

        result = await result.json();
        return result;

    }
  
    let data = await fetchData();
    return data;
}

export default getData
