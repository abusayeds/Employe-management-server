
import { SubscriptionName, SubscriptionNames } from "../modules/basic_modules/subscription/subscription.interface";
import SubscriptionModel from "../modules/basic_modules/subscription/subscription.model";
import { UserModel } from "../modules/basic_modules/user/user.model";
import { QuoteModel } from "../modules/make_modules/quotes/quotes.model";
import { role } from "../utils/role";


const admin = {
  name: "MD Admin",
  email: "admin@gmail.com",
  password: "1qazxsw2",
  role: role.super_admin,
  phone_number: "01700000000",
  image: "",
  is_email_verified: true,
  isDeleted: false,
};


export const seedSuperAdmin = async () => {


  const isSuperAdminExists = await UserModel.findOne({ email: admin.email });
  for (const plan of SubscriptionName) {
    const isPlanExists = await SubscriptionModel.findOne({ name: plan });
    if (!isPlanExists) {
      if (SubscriptionNames.Branch_Plan === plan) {
        await SubscriptionModel.create({ name: plan, per_branch_price: 0 })
      } else {
        await SubscriptionModel.create({ name: plan })
      }
      console.log(`${plan} plan created`);
    }
  }
  if (!isSuperAdminExists) {
    console.log("Super Admin created");
    await UserModel.create(admin);
  }
};

export default seedSuperAdmin;
