import mongoose, { Schema, Document, Model } from "mongoose";


export interface  ICustomer extends Document {
    name : string,
    email: string,
    phone : string,
    billingAddress : string
}


const customerSchema = new Schema<ICustomer>(

    {
    name : {
        type : String,
        required :true,
        trim : true,
    },

    email:{
        type:String,
        required:true,
        unique:true,
    },


    phone :{
        type: String,
        required:true,
        trim :true,
    },

    billingAddress:{
        type: String,
        required:true,
        trim:true,
    },
},
    {
        timestamps:true,
    }
)


const Customer : Model<ICustomer>=
    mongoose.models.Customer ||
    mongoose.model<ICustomer>("Customer" , customerSchema)



export default Customer;