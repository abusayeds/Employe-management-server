import { UserModel } from "../modules/basic_modules/user/user.model";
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

  if (!isSuperAdminExists) {

    // console.log("Super Admin created");
    await UserModel.create(admin);
  }
};

export default seedSuperAdmin;
