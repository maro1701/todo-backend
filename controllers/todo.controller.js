import {pool} from '../db.js';

export async function getTodos(req,res,next){
      const userId = req.user.id;
      try{
    const result = await pool.query(`SELECT id,task FROM todos WHERE user_id=$1`,[userId]);
    if(result.rows.length===0){
      return res.status(400).json({
         message:'Have not applied yet',
         count:result.rows.length,
         data:result.rows
      })
    }
    return res.status(200).json({
      count:result.rows.length,
      data:result.rows
    })
   } catch(err){
      next(err);
   }
}

export async function  createTodo(req,res,next){
   const userId = req.user.id;
   const {task} = req.body;
   if(!task){
      return res.status(200).json({
         message:'Task is required is required'
      })
   }
   try{
   const result = await pool.query(`INSERT  INTO todos(user_id,task) VALUES($1,$2) RETURNING id,task `,[userId,task])
    return res.status(201).json({
      message:'Todo added',
      data:result.rows[0]
    })
   } catch(err){
      next(err);
   }
}

export async function updateTodo(req,res,next){
   const {id} = req.params;
   const userId = req.user.id;
   const {task} = req.body;
    if(!id){
      return res.status(404).json({
         message:`The id for ${id} todo cannot be found`
      });
    }
    if(!task){
      return res.status(400).json({
         message:'Task is missing'
      })
    }
    try{
    const result = await pool.query(`UPDATE todos SET task = $1 WHERE id=$2 AND user_id=$3 RETURNING id,task`,[task,id,userId]);

     return res.status(200).json({
      success:true,
      message:'Todo updated',
      data:result.rows[0]
     })
   } catch(err){
      next(err);
   }
}

export async function deleteTodo(req,res,next){
   const {id} = req.params;
   if(!id){
      return res.status(404).json({
         message:`The id of ${id} cannot be found`
      })
   }
   try{
   const result = await pool.query(`DELETE  FROM todos WHERE id = $1 RETURNING id`,[id]);
   return res.status(200).json({
      success:true,
      message:'Todo deleted',
      data:result.rows[0]
   })
} catch(err){
   next(err);
}
}