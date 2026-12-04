import React, {useState} from 'react'
import {quote} from '../src/pricing/quote'
export default function Checkout() {
  const [amount,setAmount]=useState(120)
  return <button onClick={()=>setAmount(amount+10)}>Price {quote(amount)}</button>
}
