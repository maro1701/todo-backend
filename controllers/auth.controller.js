import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import {pool} from '../db.js';

const JWT_SECRET = 'supersecret';

export async function register(req,res,next){
   const {name,email,password} = req.body;
   if(!name||!email||!password){
      return res.status(400).json({
         message:'Missing fields required'
      })
   }
    try{
         const exists = await pool.query(`SELECT email from users WHERE email = $1`,[email]);
         if(exists.rows.length>0){
            return res.status(400).json({
               message:'YOU ALREADY EXISTS!'
            })
         }
         const hashed = await bcrypt.hash(password,10);
            const result = await pool.query(`INSERT INTO users(name,email,password)  VALUES($1,$2,$3) RETURNING name,email`,[name,email,hashed]);

            return res.status(201).json({
               success:true,
               message:'USER CREATED',
               data:result.rows[0]
            })
    } catch(err){
      next(err);
    }
}

export async function login(req,res,next){
   const {email,password} = req.body;
   if(!email||!password){
      return res.status(400).json({
         message:'Missing fields required for login'
      })
   }
   try{
         const result = await pool.query(`SELECT  id,name,email,password FROM users WHERE email =$1`,[email]);

         

         if(result.rows.length===0){
            return res.status(400).json({
               message:`YOU DON'T HAVE RECORDS HERE SORRY`
            });
         }
       
           const user = result.rows[0];


      const isMatch = await bcrypt.compare(password,user.password);
         if(!isMatch){
            return res.status(400).json({
               message:`INVALID PASSWORD`
            })
         }
         const token = jwt.sign({id:user.id,email:user.email},JWT_SECRET,{expiresIn:'4h'});

         return res.status(200).json({
            success:true,
            message:'LOGIN SUCCESSFUL',
            data:token
         })

   } catch(err){
      next(err);
   }
}

export function getMe(req,res,next){
   try{
   return res.status(200).json(req.user)
   } catch(err){
      next(err);
   }
}