import jwt from 'jsonwebtoken';

const JWT_SECRET = 'supersecret';

   export default function protect(req,res,next){
const authHeader = req.headers.authorization;

if(!authHeader||!authHeader.startsWith('Bearer ')){
   return res.status(400).json({
      message:'Header is needed'
   })
  
}
    const token = authHeader.split(' ')[1];
    if(!token){
      return res.status(400).json({
         message:'Invalid or missing token'
      })
    }
    try{
         const decoded = jwt.verify(token,JWT_SECRET);
         req.user = decoded;
         next();
    } catch(err){
      next(err);
    }
   }