import { readAccessToken } from "../utils/auth.utils.js"

export const authenticate = (req, res, next) =>{
    const accessToken = req.headers.Authorization?.split(" ")[1]

    if(!accessToken){
       return res.status(400).json({
        message:"Accesstoken not found in the request header"
       })
    }

    try {
        const decoded = readAccessToken(accessToken)

         req.user =  decoded

       
    } catch (err) {
        
        res.status(401).json({
            message:"invalid or expired accesstoken "
        })

    }

}