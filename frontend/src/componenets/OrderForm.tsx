import axios from "axios";
import { useState } from "react";
import type { OrderDetails } from "../types/types";

const formDesigns = {
                    border: '1px solid #ccc',
                    backgroundColor : "#E5E4E2",
                    borderRadius: '5px',
                    padding: '40px 80px',
                    margin: '10px',
                    cursor:"pointer",
                    flex:1,
                    boxShadow: '2px 2px 5px rgba(0, 0, 0, 0.1)'
                }

export const OrderFrom = (props: OrderDetails) => {

    const [type, setType]= useState<"YES"|"NO">("YES");
    const [active, setActive] = useState<"BUY" | "SELL">("BUY")
    const [shares, setShares] = useState("");

    const placeOrder = async () => 
    {
        try
        {
            const order = {
                "marketId" : props.marketId,
                "price" : 50,
                "qty" : Number(shares),
                "stockType" : type,
                "side" : active,
            }
            console.log(order);
            const res = await axios.post("http://localhost:3001/api/user/orders", order, {withCredentials:true});
            console.log(res);            
        }
        catch(error :any)
        {
            console.log(error.response);
        }
    }

    return <div style={formDesigns}>
        <div>
            <div>Title : {props.markettitle}</div>
        </div>
        <div>
            <button style={{marginTop: 20, color:(active==="BUY")?"green":"black"}} onClick={()=>setActive("BUY")}>
                BUY
            </button>
            <button style={{margin : 20, color:(active==="SELL")?"red":"black"}} onClick={()=>setActive("SELL")}>
                SELL
            </button>
        </div>  
        <div>
            <input type="number" placeholder="Shares" value={shares} onChange={(e)=>setShares(e.target.value)}></input>
        </div>
        <div style={{marginTop:10}}>
            Average Price : 50
        </div>
        <div style={{marginTop:5}}>
            Cost : {50*Number(shares)}
        </div>              
        <button style={{marginTop: 20}} onClick={()=>setType(prev=>(prev==="YES")?"NO":"YES")}>{type}</button>
        <div style={{marginTop:20}}>
            <button onClick={placeOrder}>Place order</button>
        </div>
    </div>
}
