// import { NextRequest, NextResponse } from "next/server";

// import { connectDB } from "../../../lib/mongodb";

// import User from "../../../lib/models/User";

// export async function POST(req: NextRequest) {
//   try {

//     await connectDB();
//     console.log("Connected to DB");

//     const body = await req.json();

//     const { email, password } = body;

//     const user = await User.findOne({
//       email,
//       password,
//     });

//     if (!user) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Invalid email or password",
//         },
//         {
//           status: 401,
//         }
//       );
//     }

//     return NextResponse.json({
//       success: true,
//       user,
//     });
//   } catch (error) {
//     console.log("Login error:", error);
//     return NextResponse.json(
//       {
//         success: false,
//         message: "Server Error",
//       },
//       {
//         status: 500,
//       }
//     );
//   }
// }



import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";

import { connectDB } from "../../../lib/mongodb";
import User from "../../../lib/models/User";

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    console.log("Connected to DB");

    const body = await req.json();

    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        {
          success: false,
          message: "Email and password are required",
        },
        {
          status: 400,
        }
      );
    }

    // Find user by email only
    const user = await User.findOne({ email });

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "User not found",
        },
        {
          status: 404,
        }
      );
    }

    // Compare entered password with hashed password
    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid email or password",
        },
        {
          status: 401,
        }
      );
    }

    // Remove password from response
    const userData = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      branch: user.branch,
      avatar: user.avatar,
    };

    return NextResponse.json({
      success: true,
      user: userData,
    });
  } catch (error) {
    console.log("Login error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Server Error",
      },
      {
        status: 500,
      }
    );
  }
}