"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useLocation } from "wouter"
import { Mail, Lock, User, Building, Car, Compass, BarChart4, Phone, KeyRound, Timer, ArrowLeft, Check, Loader2 } from "lucide-react"
import { useAuth } from "../hooks/use-auth"
import { useToast } from "@/hooks/use-toast"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"

const loginSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  password: z.string().min(6, "Password must be at least 6 characters"),
})

const forgotPasswordSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
})

const otpVerificationSchema = z.object({
  otp: z.string().length(6, "OTP must be exactly 6 digits").regex(/^\d{6}$/, "OTP must contain only digits")
})

const resetPasswordSchema = z
  .object({
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(6, "Password must be at least 6 characters"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  })

const registerSchema = z
  .object({
    username: z.string().min(3, "Username must be at least 3 characters"),
    email: z.string().email("Please enter a valid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(6, "Password must be at least 6 characters"),
    name: z.string().min(2, "Name must be at least 2 characters"),
    userType: z.literal("vendor"),
    companyName: z.string().min(2, "Company name is required"),
    countryCode: z.string().default("+92"),
    mobileNumber: z.string().refine((val) => /^\d{10}$/.test(val), {
      message: "Mobile number must be exactly 10 digits",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  })

const emailVerificationSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
})

type LoginFormValues = z.infer<typeof loginSchema>
type RegisterFormValues = z.infer<typeof registerSchema>
type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>
type OtpVerificationFormValues = z.infer<typeof otpVerificationSchema>
type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>
type EmailVerificationFormValues = z.infer<typeof emailVerificationSchema>

type NotificationType = "login-success" | "login-error" | "register-success" | "register-error" | "password-reset-success" | "password-reset-error"

const VendorAuthPage: React.FC = () => {
  const { user, loginMutation, registerMutation } = useAuth()
  const [location, navigate] = useLocation()
  const { toast } = useToast()

  const params = new URLSearchParams(location.split("?")[1] || "")
  const tabParam = params.get("tab")
  const [activeTab, setActiveTab] = useState(tabParam === "register" ? "register" : "login")

  const [showAnimation, setShowAnimation] = useState(false)

  // State to manage password visibility
  const [showLoginPassword, setShowLoginPassword] = useState(false)
  const [showRegisterPassword, setShowRegisterPassword] = useState(false)
  const [showRegisterConfirmPassword, setShowRegisterConfirmPassword] = useState(false)
  const [showResetPasswordField, setShowResetPasswordField] = useState(false)
  const [showResetConfirmPasswordField, setShowResetConfirmPasswordField] = useState(false)
  
  // Forgot password flow states
  const [showForgotPasswordDialog, setShowForgotPasswordDialog] = useState(false)
  const [showOtpVerification, setShowOtpVerification] = useState(false)
  const [showResetPassword, setShowResetPassword] = useState(false)
  const [isRequestingOtp, setIsRequestingOtp] = useState(false)
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false)
  const [isResettingPassword, setIsResettingPassword] = useState(false)
  const [resetUsername, setResetUsername] = useState("")
  const [phoneForReset, setPhoneForReset] = useState("")
  
  // Email verification for registration
  const [showEmailVerification, setShowEmailVerification] = useState(false)
  const [verifiedEmail, setVerifiedEmail] = useState("")
  const [isSendingEmailOtp, setIsSendingEmailOtp] = useState(false)
  const [isVerifyingEmailOtp, setIsVerifyingEmailOtp] = useState(false)
  const [maskedEmail, setMaskedEmail] = useState("")
 
  // Add a state to store the reset token
  const [resetToken, setResetToken] = useState<string>("")

  const [notification, setNotification] = useState<{
    show: boolean
    message: string
    type: NotificationType
  } | null>(null)

  useEffect(() => {
    setShowAnimation(true)

    if (user) {
      navigate("/dashboard")
    }
  }, [user, navigate])

  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  })

  const forgotPasswordForm = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      username: "",
    },
  })

  const otpVerificationForm = useForm<OtpVerificationFormValues>({
    resolver: zodResolver(otpVerificationSchema),
    defaultValues: {
      otp: "",
    },
  })

  const resetPasswordForm = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  })

  const registerForm = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
      name: "",
      userType: "vendor",
      companyName: "",
      countryCode: "+92",
      mobileNumber: "",
    },
  })

  const emailVerificationForm = useForm<EmailVerificationFormValues>({
    resolver: zodResolver(emailVerificationSchema),
    defaultValues: {
      email: "",
    },
  })

  const onLoginSubmit = (values: LoginFormValues) => {
    const credentials: { username: string; password: string } = {
      username: values.username,
      password: values.password,
    }

    loginMutation.mutate(credentials, {
      onSuccess: (user) => {
        // Show success notification
        setNotification({
          show: true,
          message: "Welcome back!",
          type: "login-success",
        })

        // Hide notification after 3 seconds and navigate
        setTimeout(() => {
          setNotification(null)
          navigate("/dashboard")
        }, 3000)
      },
      onError: (error: any) => {
        let errorMessage = "An error occurred during login"

        if (error.message) {
          if (error.message.includes("not a vendor")) {
            errorMessage = "This account is not registered as a vendor. Please use the traveler login."
          } else {
            errorMessage = error.message
          }
        }

        // Show error notification
        setNotification({
          show: true,
          message: errorMessage,
          type: "login-error",
        })

        // Hide notification after 5 seconds
        setTimeout(() => {
          setNotification(null)
        }, 5000)
      },
    })
  }

  const onRegisterSubmit = async (values: RegisterFormValues) => {
    try {
      // Check if email is verified first
      if (!verifiedEmail || verifiedEmail !== values.email) {
        // Launch email verification flow
        emailVerificationForm.setValue("email", values.email);
        setShowEmailVerification(true);
        return;
      }

      const { confirmPassword, countryCode, mobileNumber, ...otherData } = values

      // Format the phone number with country code
      const formattedPhoneNumber = `${countryCode}${mobileNumber}`

      // Register the user now that email is verified
      const registerResponse = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...otherData,
          userType: "vendor",
        }),
        credentials: "include",
      })
      
      if (!registerResponse.ok) {
        const errorData = await registerResponse.json()
        
        // Special case for email not verified
        if (errorData.code === "EMAIL_NOT_VERIFIED") {
          toast({
            title: "Email Verification Required",
            description: "Please verify your email address before registration.",
            variant: "destructive",
          })
          
          // Reset the verification state and trigger verification flow again
          setVerifiedEmail("");
          emailVerificationForm.setValue("email", values.email);
          setShowEmailVerification(true);
          return;
        }
        
        throw new Error(errorData.message || "Registration failed")
      }
      
      const userData = await registerResponse.json()
      console.log("User registered successfully", userData)
      
      // After successful registration, update the user profile with phone number
      try {
        const profileResponse = await fetch("/api/profile", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            phone: formattedPhoneNumber,
          }),
          credentials: "include",
        })
        
        if (!profileResponse.ok) {
          console.warn("Failed to update phone number, but user was registered")
        } else {
          console.log("Phone number updated successfully")
        }
      } catch (profileError) {
        console.error("Error updating phone number:", profileError)
      }
      
      // Reset the form and switch to login tab
      registerForm.reset();
      setActiveTab("login");
      
      // Show success notification
      setNotification({
        show: true,
        message: "Your account has been registered successfully! You can now login with your credentials.",
        type: "register-success",
      });
      
      // Hide notification after 5 seconds
      setTimeout(() => {
        setNotification(null);
      }, 5000);

    } catch (error: any) {
      console.error("Registration error:", error)
      
      toast({
        title: "Registration Failed",
        description: error.message || "An error occurred during registration",
        variant: "destructive",
      })
    }
  }

  // Handler for sending email verification OTP
  const onSendEmailOtp = async (values: EmailVerificationFormValues) => {
    try {
      setIsSendingEmailOtp(true);
      
      // Get registration form data for the username
      const username = registerForm.getValues("username");
      
      const response = await fetch("/api/send-email-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: values.email,
          username
        }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || "Failed to send verification code");
      }
      
      // Store the masked email for display
      setMaskedEmail(data.email);
      
      // Close email form and open OTP verification
      setShowEmailVerification(false);
      setShowOtpVerification(true);
      
      // Reset OTP form
      otpVerificationForm.reset();
      
      toast({
        title: "Verification Code Sent",
        description: "A verification code has been sent to your email address.",
      });
    } catch (error: any) {
      console.error("Error sending email verification:", error);
      toast({
        title: "Verification Failed",
        description: error.message || "We couldn't send a verification code to this email.",
        variant: "destructive",
      });
    } finally {
      setIsSendingEmailOtp(false);
    }
  };

  // Handler for verifying email OTP
  const onVerifyEmailOtp = async (values: OtpVerificationFormValues) => {
    try {
      setIsVerifyingEmailOtp(true);
      
      const email = emailVerificationForm.getValues("email");
      
      const response = await fetch("/api/verify-email-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          otp: values.otp,
        }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || "Failed to verify code");
      }
      
      // Store the verified email
      setVerifiedEmail(email);
      
      // Close the verification dialog
      setShowOtpVerification(false);
      
      try {
        // Get the registration form values
        const formValues = registerForm.getValues();
        
        // Ensure the email matches the verified email
        if (formValues.email !== email) {
          toast({
            title: "Email Mismatch",
            description: "The verified email doesn't match the one in your registration form.",
            variant: "destructive",
          });
          return;
        }
        
        const { confirmPassword, countryCode, mobileNumber, ...otherData } = formValues;

        // Format the phone number with country code
        const formattedPhoneNumber = `${countryCode}${mobileNumber}`;

        // Register the user now that email is verified
        const registerResponse = await fetch("/api/register", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...otherData,
            userType: "vendor",
          }),
          credentials: "include",
        });
        
        if (!registerResponse.ok) {
          const errorData = await registerResponse.json();
          
          // Special case for email not verified
          if (errorData.code === "EMAIL_NOT_VERIFIED") {
            toast({
              title: "Email Verification Required",
              description: "Please verify your email address before registration.",
              variant: "destructive",
            });
            
            // Reset the verification state and trigger verification flow again
            setVerifiedEmail("");
            emailVerificationForm.setValue("email", formValues.email);
            setShowEmailVerification(true);
            return;
          }
          
          throw new Error(errorData.message || "Registration failed");
        }
        
        const userData = await registerResponse.json();
        console.log("User registered successfully", userData);
        
        // After successful registration, update the user profile with phone number
        try {
          const profileResponse = await fetch("/api/profile", {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              phone: formattedPhoneNumber,
            }),
            credentials: "include",
          });
          
          if (!profileResponse.ok) {
            console.warn("Failed to update phone number, but user was registered");
          } else {
            console.log("Phone number updated successfully");
          }
        } catch (profileError) {
          console.error("Error updating phone number:", profileError);
        }
        
        // Reset the registration form
        registerForm.reset();
        
        // Switch to login tab
        setActiveTab("login");
        
        // Show success notification
        setNotification({
          show: true,
          message: "Your account has been registered successfully! You can now login with your credentials.",
          type: "register-success",
        });
        
        // Hide notification after 5 seconds
        setTimeout(() => {
          setNotification(null);
        }, 5000);
      } catch (error: any) {
        console.error("Registration error:", error);
        toast({
          title: "Registration Failed",
          description: error.message || "An error occurred during registration",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error("Error verifying email:", error);
      toast({
        title: "Verification Failed",
        description: error.message || "We couldn't verify your email. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsVerifyingEmailOtp(false);
    }
  };

  const onForgotPasswordSubmit = async (values: ForgotPasswordFormValues) => {
    setIsRequestingOtp(true)
    
    try {
      // Make an actual API call to the forgot-password endpoint
      const response = await fetch("/api/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: values.username
        }),
      });
      
      const data = await response.json();
      
      if (!response.ok && response.status !== 200) {
        throw new Error(data.message || "Failed to send verification code");
      }
      
      // Store the username for later use in verification
      setResetUsername(values.username);
      
      // If we received a masked phone number, use it
      if (data.phone) {
        setPhoneForReset(data.phone);
      } else {
        setPhoneForReset("xxxxxxxxxxxx"); // Fallback
      }
      
      // Close the forgot password dialog and open the OTP verification dialog
      setShowForgotPasswordDialog(false);
      setShowOtpVerification(true);
      
      toast({
        title: "OTP Sent",
        description: "A verification code has been sent to your registered mobile number.",
      });
    } catch (error: any) {
      console.error("Error requesting password reset:", error);
      toast({
        title: "Reset Request Failed",
        description: error.message || "We couldn't find an account with that username.",
        variant: "destructive",
      });
    } finally {
      setIsRequestingOtp(false);
    }
  }
  
  const onVerifyOtp = async (values: OtpVerificationFormValues) => {
    try {
      setIsVerifyingOtp(true)
      
      // This is for password reset flow ONLY - registration no longer uses OTP
      console.log("Verifying OTP for password reset. Username:", resetUsername);
      
      const verifyResponse = await fetch("/api/verify-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: resetUsername,
          otp: values.otp,
        }),
      })

      if (!verifyResponse.ok) {
        const errorData = await verifyResponse.json()
        console.error("OTP verification failed:", errorData);
        
        // Handle different error types based on error code
        if (errorData.code === "NO_OTP_FOUND") {
          toast({
            title: "No Active Request",
            description: "There's no active verification request. Please request a new code.",
            variant: "destructive",
          });
          
          // Send user back to forgot password screen
          setShowOtpVerification(false);
          setShowForgotPasswordDialog(true);
          setIsVerifyingOtp(false);
          return;
        } else if (errorData.code === "INVALID_OTP") {
          toast({
            title: "Invalid Code",
            description: errorData.message || "The verification code you entered is incorrect or has expired. Please try again.",
            variant: "destructive",
          });
          
          // Reset only the OTP field, not the entire form
          otpVerificationForm.resetField("otp");
          setIsVerifyingOtp(false);
          
          // Add visual feedback
          const otpInput = document.querySelector('input[name="otp"]');
          if (otpInput) {
            (otpInput as HTMLElement).classList.add('shake-animation', 'border-red-500');
            setTimeout(() => {
              (otpInput as HTMLElement).classList.remove('shake-animation', 'border-red-500');
            }, 1000);
          }
          
          return;
        } else {
          // Generic error handler
          toast({
            title: "Verification Failed",
            description: errorData.message || "Something went wrong during verification. Please try again.",
            variant: "destructive",
          });
          setIsVerifyingOtp(false);
          return;
        }
        
        throw new Error(errorData.message || "OTP verification failed");
      }

      // OTP verified successfully
      const verifyData = await verifyResponse.json();
      console.log("OTP verification successful", verifyData);
      
      // Store the reset token for the next step
      if (verifyData.tempToken) {
        setResetToken(verifyData.tempToken);
        console.log("Reset token stored for password reset");
      }

      setShowOtpVerification(false);
      setShowResetPassword(true);
    } catch (error: any) {
      console.error("OTP verification error:", error);
      toast({
        title: "Verification Failed",
        description: error.message || "An error occurred during verification",
        variant: "destructive",
      });
    } finally {
      setIsVerifyingOtp(false);
    }
  }
  
  const onResetPassword = async (values: ResetPasswordFormValues) => {
    setIsResettingPassword(true)
    
    try {
      // Make an actual API call to reset the password
      const response = await fetch("/api/reset-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: resetUsername,
          token: resetToken,
          password: values.password,
          confirmPassword: values.confirmPassword
        }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || "Password reset failed");
      }
      
      // Close the reset password dialog
      setShowResetPassword(false);
      
      // Show success notification
      setNotification({
        show: true,
        message: "Your password has been reset successfully. You can now log in with your new password.",
        type: "password-reset-success",
      });
      
      // Hide notification after 5 seconds
      setTimeout(() => {
        setNotification(null);
      }, 5000);
    } catch (error: any) {
      console.error("Password reset error:", error);
      setNotification({
        show: true,
        message: error.message || "We couldn't reset your password. Please try again.",
        type: "password-reset-error",
      });
      
      // Hide notification after 5 seconds
      setTimeout(() => {
        setNotification(null);
      }, 5000);
    } finally {
      setIsResettingPassword(false);
      resetPasswordForm.reset();
    }
  }

  // Helper function to get notification styles based on type
  const getNotificationStyles = (type: NotificationType) => {
    switch (type) {
      case "login-success":
      case "password-reset-success":
        return {
          bg: "bg-green-50",
          iconBg: "bg-green-100",
          iconColor: "text-green-600",
          titleColor: "text-green-800",
          textColor: "text-green-600",
        }
      case "register-success":
        return {
          bg: "bg-blue-50",
          iconBg: "bg-blue-100",
          iconColor: "text-blue-600",
          titleColor: "text-blue-800",
          textColor: "text-blue-600",
        }
      case "login-error":
      case "register-error":
      case "password-reset-error":
        return {
          bg: "bg-red-50",
          iconBg: "bg-red-100",
          iconColor: "text-red-600",
          titleColor: "text-red-800",
          textColor: "text-red-600",
        }
    }
  }

  // Helper function to get notification title based on type
  const getNotificationTitle = (type: NotificationType) => {
    switch (type) {
      case "login-success":
        return "Login Successful"
      case "register-success":
        return "Registration Successful"
      case "password-reset-success":
        return "Password Reset Successful"
      case "login-error":
        return "Login Failed"
      case "register-error":
        return "Registration Failed"
      case "password-reset-error":
        return "Password Reset Failed"
    }
  }

  // Helper function to get notification icon based on type
  const getNotificationIcon = (type: NotificationType) => {
    if (type === "login-success" || type === "register-success") {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-8 w-8"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      )
    } else {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-8 w-8"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      )
    }
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gradient-to-br from-blue-50 to-indigo-50 overflow-hidden">
      <div className="absolute inset-0 opacity-10 bg-[url('https://images.unsplash.com/photo-1482938289607-e9573fc25ebb')] bg-cover bg-center"></div>
      <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 to-indigo-600/10"></div>

      <div className="absolute top-0 left-0 w-64 h-64 bg-blue-400/20 rounded-full filter blur-3xl animate-pulse"></div>
      <div
        className="absolute bottom-0 right-0 w-80 h-80 bg-indigo-400/20 rounded-full filter blur-3xl animate-pulse"
        style={{ animationDelay: "2s" }}
      ></div>

      <div
        className={`w-full md:w-1/2 flex items-center justify-center p-4 md:p-8 z-10 transition-all duration-700 ease-out ${showAnimation ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-10"}`}
      >
        <div className="w-full max-w-md backdrop-blur-sm bg-white/80 p-4 md:p-8 rounded-2xl shadow-xl border border-white/20">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-4">
              <div className="h-12 w-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
                <Building className="text-white h-6 w-6" />
              </div>
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-700 bg-clip-text text-transparent">
              Vendor Portal
            </h1>
            <p className="text-gray-600 mt-2">Manage your tourism business dashboard</p>
            <div className="mt-4">
              <Button
                variant="outline"
                onClick={() => navigate("/traveler-auth")}
                className="transition-all hover:bg-blue-50 border-blue-200 hover:border-blue-300"
              >
                Switch to Traveler Login
              </Button>
            </div>
          </div>

          <Tabs
            defaultValue="login"
            onValueChange={setActiveTab}
            value={activeTab}
            className="transition-all duration-300"
          >
            <TabsList className="grid w-full grid-cols-2 mb-8 bg-blue-100/50">
              <TabsTrigger value="login" className="data-[state=active]:bg-white data-[state=active]:text-blue-700">
                Login
              </TabsTrigger>
              <TabsTrigger value="register" className="data-[state=active]:bg-white data-[state=active]:text-blue-700">
                Register
              </TabsTrigger>
            </TabsList>

            <TabsContent value="login" className="animate-in fade-in-50 slide-in-from-left-5 duration-300">
              <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-gray-800">Vendor Login</CardTitle>
                  <CardDescription>Access your tourism business dashboard</CardDescription>
                </CardHeader>
                <CardContent>
                  <Form {...loginForm}>
                    <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-4">
                      <FormField
                        control={loginForm.control}
                        name="username"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-gray-700">Username</FormLabel>
                            <FormControl>
                              <div className="relative group">
                                <span className="absolute left-3 top-3 text-gray-400 transition-colors group-hover:text-blue-500">
                                  <User size={16} />
                                </span>
                                <Input
                                  {...field}
                                  className="pl-9 border-gray-200 focus:border-blue-500 transition-all bg-white"
                                  placeholder="Enter your username"
                                />
                              </div>
                            </FormControl>
                            <FormMessage className="text-red-500" />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={loginForm.control}
                        name="password"
                        render={({ field }) => (
                          <FormItem>
                            <div className="flex items-center justify-between">
                              <FormLabel className="text-gray-700">Password</FormLabel>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.preventDefault();
                                  setShowForgotPasswordDialog(true);
                                }}
                                className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                              >
                                Forgot Password?
                              </button>
                            </div>
                            <FormControl>
                              <div className="relative group">
                                <span className="absolute left-3 top-3 text-gray-400 transition-colors group-hover:text-blue-500">
                                  <Lock size={16} />
                                </span>
                                <Input
                                  {...field}
                                  type={showLoginPassword ? "text" : "password"}
                                  className="pl-9 pr-10 border-gray-200 focus:border-blue-500 transition-all bg-white"
                                  placeholder="Enter your password"
                                />
                                <button
                                  type="button"
                                  className="absolute right-3 top-3 text-gray-400 hover:text-blue-500 transition-colors"
                                  onClick={() => setShowLoginPassword(!showLoginPassword)}
                                  tabIndex={-1}
                                >
                                  {showLoginPassword ? (
                                    <svg 
                                      xmlns="http://www.w3.org/2000/svg" 
                                      viewBox="0 0 24 24" 
                                      fill="none" 
                                      stroke="currentColor" 
                                      strokeWidth="2" 
                                      strokeLinecap="round" 
                                      strokeLinejoin="round" 
                                      className="h-4 w-4"
                                    >
                                      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"></path>
                                      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"></path>
                                      <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"></path>
                                      <line x1="2" x2="22" y1="2" y2="22"></line>
                                    </svg>
                                  ) : (
                                    <svg 
                                      xmlns="http://www.w3.org/2000/svg" 
                                      viewBox="0 0 24 24" 
                                      fill="none" 
                                      stroke="currentColor" 
                                      strokeWidth="2" 
                                      strokeLinecap="round" 
                                      strokeLinejoin="round" 
                                      className="h-4 w-4"
                                    >
                                      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path>
                                      <circle cx="12" cy="12" r="3"></circle>
                                    </svg>
                                  )}
                                </button>
                              </div>
                            </FormControl>
                            <FormMessage className="text-red-500" />
                          </FormItem>
                        )}
                      />

                      <Button
                        type="submit"
                        className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 transition-all"
                        disabled={loginMutation.isPending}
                      >
                        {loginMutation.isPending ? (
                          <div className="flex items-center">
                            <svg
                              className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                              xmlns="http://www.w3.org/2000/svg"
                              fill="none"
                              viewBox="0 0 24 24"
                            >
                              <circle
                                className="opacity-25"
                                cx="12"
                                cy="12"
                                r="10"
                                stroke="currentColor"
                                strokeWidth="4"
                              ></circle>
                              <path
                                className="opacity-75"
                                fill="currentColor"
                                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                              ></path>
                            </svg>
                            Signing in...
                          </div>
                        ) : (
                          "Sign in as Vendor"
                        )}
                      </Button>

                      <div className="text-center mt-4">
                        <p className="text-sm text-gray-500">
                          Demo: username: <span className="text-blue-600">demo</span>, password:{" "}
                          <span className="text-blue-600">demo123</span>
                        </p>
                      </div>
                    </form>
                  </Form>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="register" className="animate-in fade-in-50 slide-in-from-right-5 duration-300">
              <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-gray-800">Register as Vendor</CardTitle>
                  <CardDescription>Create an account to manage your tourism services</CardDescription>
                </CardHeader>
                <CardContent>
                  <Form {...registerForm}>
                    <form onSubmit={registerForm.handleSubmit(onRegisterSubmit)} className="space-y-4">
                      <FormField
                        control={registerForm.control}
                        name="username"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-gray-700">Username</FormLabel>
                            <FormControl>
                              <div className="relative group">
                                <span className="absolute left-3 top-3 text-gray-400 transition-colors group-hover:text-blue-500">
                                  <User size={16} />
                                </span>
                                <Input
                                  {...field}
                                  className="pl-9 border-gray-200 focus:border-blue-500 transition-all bg-white"
                                  placeholder="Choose a username"
                                />
                              </div>
                            </FormControl>
                            <FormMessage className="text-red-500" />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={registerForm.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-gray-700">Email</FormLabel>
                            <FormControl>
                              <div className="relative group">
                                <span className="absolute left-3 top-3 text-gray-400 transition-colors group-hover:text-blue-500">
                                  <Mail size={16} />
                                </span>
                                <Input
                                  {...field}
                                  type="email"
                                  className="pl-9 border-gray-200 focus:border-blue-500 transition-all bg-white"
                                  placeholder="Enter your email"
                                />
                              </div>
                            </FormControl>
                            <FormMessage className="text-red-500" />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={registerForm.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-gray-700">Full Name</FormLabel>
                            <FormControl>
                              <div className="relative group">
                                <span className="absolute left-3 top-3 text-gray-400 transition-colors group-hover:text-blue-500">
                                  <User size={16} />
                                </span>
                                <Input
                                  {...field}
                                  className="pl-9 border-gray-200 focus:border-blue-500 transition-all bg-white"
                                  placeholder="Enter your full name"
                                />
                              </div>
                            </FormControl>
                            <FormMessage className="text-red-500" />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={registerForm.control}
                        name="companyName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-gray-700">Company Name</FormLabel>
                            <FormControl>
                              <div className="relative group">
                                <span className="absolute left-3 top-3 text-gray-400 transition-colors group-hover:text-blue-500">
                                  <Building size={16} />
                                </span>
                                <Input
                                  {...field}
                                  className="pl-9 border-gray-200 focus:border-blue-500 transition-all bg-white"
                                  placeholder="Enter your company name"
                                />
                              </div>
                            </FormControl>
                            <FormMessage className="text-red-500" />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={registerForm.control}
                        name="mobileNumber"
                        render={({ field }) => {
                          // Override the onChange handler to allow only digits and max 10 digits
                          const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
                            const value = e.target.value
                            // Only allow digits
                            const digitsOnly = value.replace(/\D/g, "")
                            // Limit to 10 digits
                            const truncated = digitsOnly.slice(0, 10)
                            // Update the field value
                            field.onChange(truncated)
                          }

                          return (
                            <FormItem>
                              <FormLabel className="text-gray-700">Mobile Number</FormLabel>
                              <div className="flex gap-2">
                                <div className="w-24">
                                  <FormField
                                    control={registerForm.control}
                                    name="countryCode"
                                    render={({ field: countryField }) => (
                                      <Select value={countryField.value} onValueChange={countryField.onChange}>
                                        <SelectTrigger>
                                          <SelectValue placeholder="+92" />
                                        </SelectTrigger>
                                        <SelectContent>
                                          <SelectGroup>
                                            <SelectLabel>Countries</SelectLabel>
                                            <SelectItem value="+92">+92 (PK)</SelectItem>
                                            <SelectItem value="+1">+1 (US)</SelectItem>
                                            <SelectItem value="+44">+44 (UK)</SelectItem>
                                            <SelectItem value="+91">+91 (IN)</SelectItem>
                                            <SelectItem value="+971">+971 (UAE)</SelectItem>
                                            <SelectItem value="+966">+966 (SA)</SelectItem>
                                            <SelectItem value="+86">+86 (CN)</SelectItem>
                                          </SelectGroup>
                                        </SelectContent>
                                      </Select>
                                    )}
                                  />
                                </div>
                                <div className="flex-1">
                                  <FormControl>
                                    <div className="relative group">
                                      <span className="absolute left-3 top-3 text-gray-400 transition-colors group-hover:text-blue-500">
                                        <Phone size={16} />
                                      </span>
                                      <Input
                                        value={field.value}
                                        onChange={handleChange}
                                        onBlur={field.onBlur}
                                        name={field.name}
                                        ref={field.ref}
                                        className="pl-9 border-gray-200 focus:border-blue-500 transition-all bg-white"
                                        placeholder="3001234567 (10 digits)"
                                        type="tel"
                                        inputMode="numeric"
                                        maxLength={10}
                                      />
                                    </div>
                                  </FormControl>
                                </div>
                              </div>
                              <FormMessage className="text-red-500" />
                            </FormItem>
                          )
                        }}
                      />

                      <FormField
                        control={registerForm.control}
                        name="password"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-gray-700">Password</FormLabel>
                            <FormControl>
                              <div className="relative group">
                                <span className="absolute left-3 top-3 text-gray-400 transition-colors group-hover:text-blue-500">
                                  <Lock size={16} />
                                </span>
                                <Input
                                  {...field}
                                  type={showRegisterPassword ? "text" : "password"}
                                  className="pl-9 pr-10 border-gray-200 focus:border-blue-500 transition-all bg-white"
                                  placeholder="Create a strong password"
                                />
                                <button
                                  type="button"
                                  className="absolute right-3 top-3 text-gray-400 hover:text-blue-500 transition-colors"
                                  onClick={() => setShowRegisterPassword(!showRegisterPassword)}
                                  tabIndex={-1}
                                >
                                  {showRegisterPassword ? (
                                    <svg 
                                      xmlns="http://www.w3.org/2000/svg" 
                                      viewBox="0 0 24 24" 
                                      fill="none" 
                                      stroke="currentColor" 
                                      strokeWidth="2" 
                                      strokeLinecap="round" 
                                      strokeLinejoin="round" 
                                      className="h-4 w-4"
                                    >
                                      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"></path>
                                      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"></path>
                                      <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"></path>
                                      <line x1="2" x2="22" y1="2" y2="22"></line>
                                    </svg>
                                  ) : (
                                    <svg 
                                      xmlns="http://www.w3.org/2000/svg" 
                                      viewBox="0 0 24 24" 
                                      fill="none" 
                                      stroke="currentColor" 
                                      strokeWidth="2" 
                                      strokeLinecap="round" 
                                      strokeLinejoin="round" 
                                      className="h-4 w-4"
                                    >
                                      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path>
                                      <circle cx="12" cy="12" r="3"></circle>
                                    </svg>
                                  )}
                                </button>
                              </div>
                            </FormControl>
                            <FormMessage className="text-red-500" />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={registerForm.control}
                        name="confirmPassword"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-gray-700">Confirm Password</FormLabel>
                            <FormControl>
                              <div className="relative group">
                                <span className="absolute left-3 top-3 text-gray-400 transition-colors group-hover:text-blue-500">
                                  <Lock size={16} />
                                </span>
                                <Input
                                  {...field}
                                  type={showRegisterConfirmPassword ? "text" : "password"}
                                  className="pl-9 pr-10 border-gray-200 focus:border-blue-500 transition-all bg-white"
                                  placeholder="Confirm your password"
                                />
                                <button
                                  type="button"
                                  className="absolute right-3 top-3 text-gray-400 hover:text-blue-500 transition-colors"
                                  onClick={() => setShowRegisterConfirmPassword(!showRegisterConfirmPassword)}
                                  tabIndex={-1}
                                >
                                  {showRegisterConfirmPassword ? (
                                    <svg 
                                      xmlns="http://www.w3.org/2000/svg" 
                                      viewBox="0 0 24 24" 
                                      fill="none" 
                                      stroke="currentColor" 
                                      strokeWidth="2" 
                                      strokeLinecap="round" 
                                      strokeLinejoin="round" 
                                      className="h-4 w-4"
                                    >
                                      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"></path>
                                      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"></path>
                                      <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"></path>
                                      <line x1="2" x2="22" y1="2" y2="22"></line>
                                    </svg>
                                  ) : (
                                    <svg 
                                      xmlns="http://www.w3.org/2000/svg" 
                                      viewBox="0 0 24 24" 
                                      fill="none" 
                                      stroke="currentColor" 
                                      strokeWidth="2" 
                                      strokeLinecap="round" 
                                      strokeLinejoin="round" 
                                      className="h-4 w-4"
                                    >
                                      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path>
                                      <circle cx="12" cy="12" r="3"></circle>
                                    </svg>
                                  )}
                                </button>
                              </div>
                            </FormControl>
                            <FormMessage className="text-red-500" />
                          </FormItem>
                        )}
                      />

                      <Button
                        type="submit"
                        className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 transition-all"
                        disabled={registerMutation.isPending}
                      >
                        {registerMutation.isPending ? (
                          <div className="flex items-center">
                            <svg
                              className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                              xmlns="http://www.w3.org/2000/svg"
                              fill="none"
                              viewBox="0 0 24 24"
                            >
                              <circle
                                className="opacity-25"
                                cx="12"
                                cy="12"
                                r="10"
                                stroke="currentColor"
                                strokeWidth="4"
                              ></circle>
                              <path
                                className="opacity-75"
                                fill="currentColor"
                                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                              ></path>
                            </svg>
                            Creating account...
                          </div>
                        ) : (
                          "Register as Vendor"
                        )}
                      </Button>
                    </form>
                  </Form>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <div
        className={`w-full md:w-1/2 bg-gradient-to-br from-blue-600 to-indigo-700 p-4 md:p-8 flex items-start justify-center relative overflow-hidden md:sticky md:top-0 h-auto min-h-[50vh] md:h-screen transition-all duration-700 ease-out ${showAnimation ? "opacity-100 translate-x-0" : "opacity-0 translate-x-10"}`}
      >
        <div className="max-w-lg text-center text-white relative z-10 mt-8 md:mt-16">
          <div className="absolute -top-20 -left-20 w-40 h-40 bg-indigo-500/30 rounded-full filter blur-3xl"></div>
          <div className="absolute -bottom-20 -right-20 w-40 h-40 bg-blue-500/30 rounded-full filter blur-3xl"></div>

          <h2 className="text-3xl md:text-4xl font-bold mb-4 relative animate-fade-in-down">
            <span className="bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">
              Tourism Vendor Hub
            </span>
          </h2>
          <p className="text-lg md:text-xl text-blue-100 mb-8 animate-fade-in-up">
            A complete platform for tourism vendors to manage hotels, restaurants, cars, and tour guide services all in
            one place.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            <div className="bg-white/10 p-4 rounded-xl backdrop-blur-sm border border-white/10 hover:bg-white/20 transition-all transform hover:-translate-y-1 duration-300 animate-fade-in">
              <div className="bg-gradient-to-r from-blue-500 to-indigo-500 w-12 h-12 rounded-lg flex items-center justify-center mb-3 mx-auto shadow-lg">
                <Building size={24} className="text-white" />
              </div>
              <h3 className="font-semibold text-lg text-white">Hotels & Restaurants</h3>
              <p className="text-blue-100 text-sm">Manage your properties and food services</p>
            </div>

            <div
              className="bg-white/10 p-4 rounded-xl backdrop-blur-sm border border-white/10 hover:bg-white/20 transition-all transform hover:-translate-y-1 duration-300 animate-fade-in"
              style={{ animationDelay: "0.2s" }}
            >
              <div className="bg-gradient-to-r from-blue-500 to-indigo-500 w-12 h-12 rounded-lg flex items-center justify-center mb-3 mx-auto shadow-lg">
                <Car size={24} className="text-white" />
              </div>
              <h3 className="font-semibold text-lg text-white">Car Rentals</h3>
              <p className="text-blue-100 text-sm">Keep track of your vehicle fleet</p>
            </div>

            <div
              className="bg-white/10 p-4 rounded-xl backdrop-blur-sm border border-white/10 hover:bg-white/20 transition-all transform hover:-translate-y-1 duration-300 animate-fade-in"
              style={{ animationDelay: "0.4s" }}
            >
              <div className="bg-gradient-to-r from-blue-500 to-indigo-500 w-12 h-12 rounded-lg flex items-center justify-center mb-3 mx-auto shadow-lg">
                <Compass size={24} className="text-white" />
              </div>
              <h3 className="font-semibold text-lg text-white">Tour Guides</h3>
              <p className="text-blue-100 text-sm">Connect guides with your customers</p>
            </div>

            <div
              className="bg-white/10 p-4 rounded-xl backdrop-blur-sm border border-white/10 hover:bg-white/20 transition-all transform hover:-translate-y-1 duration-300 animate-fade-in"
              style={{ animationDelay: "0.6s" }}
            >
              <div className="bg-gradient-to-r from-blue-500 to-indigo-500 w-12 h-12 rounded-lg flex items-center justify-center mb-3 mx-auto shadow-lg">
                <BarChart4 size={24} className="text-white" />
              </div>
              <h3 className="font-semibold text-lg text-white">Detailed Analytics</h3>
              <p className="text-blue-100 text-sm">Track performance and optimize revenue</p>
            </div>
          </div>
        </div>
      </div>

      {/* Notification Popup */}
      {notification && notification.show && (
        <div className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none">
          <div
            className={`bg-white rounded-lg shadow-2xl p-6 max-w-md mx-auto transform transition-all duration-500 ease-out ${
              notification.show ? "opacity-100 scale-100" : "opacity-0 scale-95"
            }`}
          >
            <div className={`text-center p-4 rounded-lg ${getNotificationStyles(notification.type).bg}`}>
              <div
                className={`w-16 h-16 mx-auto flex items-center justify-center rounded-full mb-4 ${
                  getNotificationStyles(notification.type).iconBg
                } ${getNotificationStyles(notification.type).iconColor}`}
              >
                {getNotificationIcon(notification.type)}
              </div>
              <h3 className={`text-xl font-bold mb-2 ${getNotificationStyles(notification.type).titleColor}`}>
                {getNotificationTitle(notification.type)}
              </h3>
              <p className={getNotificationStyles(notification.type).textColor}>{notification.message}</p>
            </div>
          </div>
        </div>
      )}

      {/* Forgot Password Dialog */}
      <Dialog open={showForgotPasswordDialog} onOpenChange={setShowForgotPasswordDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="flex items-center justify-center mb-4">
              <div className="h-16 w-16 bg-blue-100 flex items-center justify-center rounded-full">
                <KeyRound className="h-8 w-8 text-blue-600" />
              </div>
            </div>
            <DialogTitle className="text-center text-xl mb-2">Forgot Your Password?</DialogTitle>
            <DialogDescription className="text-center">
              Enter your username and we'll send a verification code to your registered phone number.
            </DialogDescription>
          </DialogHeader>
          
          <Form {...forgotPasswordForm}>
            <form onSubmit={forgotPasswordForm.handleSubmit(onForgotPasswordSubmit)} className="space-y-4 py-4">
              <FormField
                control={forgotPasswordForm.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Username</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute left-3 top-3 text-gray-400">
                          <User size={16} />
                        </span>
                        <Input 
                          {...field} 
                          className="pl-9" 
                          placeholder="Enter your username" 
                          disabled={isRequestingOtp}
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <DialogFooter className="flex flex-col sm:flex-row sm:justify-between sm:space-x-2 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowForgotPasswordDialog(false)}
                  disabled={isRequestingOtp}
                  className="mb-2 sm:mb-0"
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isRequestingOtp}>
                  {isRequestingOtp ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Sending Code...
                    </>
                  ) : (
                    "Send Verification Code"
                  )}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Email Verification Dialog */}
      <Dialog open={showEmailVerification} onOpenChange={isSendingEmailOtp ? undefined : setShowEmailVerification}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="flex items-center justify-center mb-4">
              <div className="h-16 w-16 bg-blue-100 flex items-center justify-center rounded-full">
                <Mail className="h-8 w-8 text-blue-600" />
              </div>
            </div>
            <DialogTitle className="text-center text-xl mb-2">Verify Your Email</DialogTitle>
            <DialogDescription className="text-center">
              We'll send a verification code to your email address to confirm it's you.
            </DialogDescription>
          </DialogHeader>
          
          <Form {...emailVerificationForm}>
            <form onSubmit={emailVerificationForm.handleSubmit(onSendEmailOtp)} className="space-y-4 py-4">
              <FormField
                control={emailVerificationForm.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email Address</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute left-3 top-3 text-gray-400">
                          <Mail size={16} />
                        </span>
                        <Input 
                          {...field} 
                          className="pl-9" 
                          placeholder="Enter your email address" 
                          disabled={isSendingEmailOtp}
                          type="email"
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <DialogFooter className="flex flex-col sm:flex-row sm:justify-between sm:space-x-2 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowEmailVerification(false)}
                  disabled={isSendingEmailOtp}
                  className="mb-2 sm:mb-0"
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSendingEmailOtp}>
                  {isSendingEmailOtp ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Sending Code...
                    </>
                  ) : (
                    "Send Verification Code"
                  )}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* OTP Verification Dialog */}
      <Dialog open={showOtpVerification} onOpenChange={isVerifyingOtp || isVerifyingEmailOtp ? undefined : setShowOtpVerification}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="flex items-center justify-center mb-4">
              <div className="h-16 w-16 bg-blue-100 flex items-center justify-center rounded-full">
                <KeyRound className="h-8 w-8 text-blue-600" />
              </div>
            </div>
            <DialogTitle className="text-center text-xl mb-2">Verification Code</DialogTitle>
            <DialogDescription className="text-center">
              {resetUsername 
                ? `We've sent a verification code to ${phoneForReset}. Please enter the 6-digit code below.`
                : `We've sent a verification code to ${maskedEmail}. Please enter the 6-digit code below.`
              }
            </DialogDescription>
          </DialogHeader>
          
          <Form {...otpVerificationForm}>
            <form onSubmit={
              resetUsername 
                ? otpVerificationForm.handleSubmit(onVerifyOtp)
                : otpVerificationForm.handleSubmit(onVerifyEmailOtp)
            } className="space-y-4 py-4">
              <FormField
                control={otpVerificationForm.control}
                name="otp"
                render={({ field }) => (
                  <FormItem className="mx-auto">
                    <FormControl>
                      <div className="relative">
                        <Input 
                          {...field}
                          className="text-center tracking-widest text-2xl font-bold py-8 px-4 bg-gray-50 border-2 border-blue-200 focus:border-blue-500 focus:ring-blue-500"
                          placeholder="Enter 6-digit code"
                          maxLength={6}
                          onChange={(e) => field.onChange(e.target.value.replace(/[^0-9]/g, '').substring(0, 6))}
                          inputMode="numeric"
                          autoComplete="one-time-code"
                          disabled={isVerifyingOtp || isVerifyingEmailOtp}
                          autoFocus
                        />
                        {field.value.length > 0 && (
                          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                            {field.value.length === 6 ? (
                              <Check className="text-green-500 h-6 w-6" />
                            ) : (
                              <span className="text-sm text-muted-foreground">{field.value.length}/6</span>
                            )}
                          </div>
                        )}
                      </div>
                    </FormControl>
                    <FormMessage className="text-center" />
                    <div className="text-sm text-center mt-4 text-muted-foreground">
                      <p className="mb-1 flex items-center justify-center">
                        <Timer className="mr-1 h-4 w-4" />
                        Code expires in 5:00 minutes
                      </p>
                      <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-100">
                        <p className="text-sm text-blue-700 font-medium">
                          Please check your {resetUsername ? "phone" : "email"} for the verification code.
                        </p>
                        <p className="text-xs mt-1 text-blue-600">
                          If you don't receive a code within a few minutes, please check your spam folder or try again.
                        </p>
                      </div>
                    </div>
                  </FormItem>
                )}
              />
              
              <DialogFooter className="flex flex-col sm:flex-row sm:justify-between sm:space-x-2 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    if (resetUsername) {
                      // Password reset flow
                      setShowOtpVerification(false)
                      setShowForgotPasswordDialog(true)
                    } else {
                      // Email verification flow
                      setShowOtpVerification(false)
                      setShowEmailVerification(true)
                    }
                  }}
                  disabled={isVerifyingOtp || isVerifyingEmailOtp}
                  className="mb-2 sm:mb-0"
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back
                </Button>
                <Button 
                  type="submit"
                  disabled={otpVerificationForm.watch("otp").length !== 6 || isVerifyingOtp || isVerifyingEmailOtp}
                  className={otpVerificationForm.watch("otp").length === 6 ? "bg-green-600 hover:bg-green-700" : ""}
                >
                  {isVerifyingOtp || isVerifyingEmailOtp ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    <>
                      <Check className="mr-2 h-4 w-4" />
                      Verify Code
                    </>
                  )}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Reset Password Dialog */}
      <Dialog open={showResetPassword} onOpenChange={isResettingPassword ? undefined : setShowResetPassword}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="flex items-center justify-center mb-4">
              <div className="h-16 w-16 bg-blue-100 flex items-center justify-center rounded-full">
                <Lock className="h-8 w-8 text-blue-600" />
              </div>
            </div>
            <DialogTitle className="text-center text-xl mb-2">Set New Password</DialogTitle>
            <DialogDescription className="text-center">
              Create a new password for your vendor account.
            </DialogDescription>
          </DialogHeader>
          
          <Form {...resetPasswordForm}>
            <form onSubmit={resetPasswordForm.handleSubmit(onResetPassword)} className="space-y-4 py-4">
              <FormField
                control={resetPasswordForm.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>New Password</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute left-3 top-3 text-gray-400">
                          <Lock size={16} />
                        </span>
                        <Input 
                          {...field} 
                          type={showResetPasswordField ? "text" : "password"}
                          className="pl-9 pr-10" 
                          placeholder="Enter your new password" 
                          disabled={isResettingPassword}
                        />
                        <button
                          type="button"
                          className="absolute right-3 top-3 text-gray-400 hover:text-blue-500 transition-colors"
                          onClick={() => setShowResetPasswordField(!showResetPasswordField)}
                          tabIndex={-1}
                          disabled={isResettingPassword}
                        >
                          {showResetPasswordField ? (
                            <svg 
                              xmlns="http://www.w3.org/2000/svg" 
                              viewBox="0 0 24 24" 
                              fill="none" 
                              stroke="currentColor" 
                              strokeWidth="2" 
                              strokeLinecap="round" 
                              strokeLinejoin="round" 
                              className="h-4 w-4"
                            >
                              <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"></path>
                              <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"></path>
                              <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"></path>
                              <line x1="2" x2="22" y1="2" y2="22"></line>
                            </svg>
                          ) : (
                            <svg 
                              xmlns="http://www.w3.org/2000/svg" 
                              viewBox="0 0 24 24" 
                              fill="none" 
                              stroke="currentColor" 
                              strokeWidth="2" 
                              strokeLinecap="round" 
                              strokeLinejoin="round" 
                              className="h-4 w-4"
                            >
                              <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path>
                              <circle cx="12" cy="12" r="3"></circle>
                            </svg>
                          )}
                        </button>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={resetPasswordForm.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Confirm New Password</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute left-3 top-3 text-gray-400">
                          <Lock size={16} />
                        </span>
                        <Input 
                          {...field} 
                          type={showResetConfirmPasswordField ? "text" : "password"}
                          className="pl-9 pr-10" 
                          placeholder="Confirm your new password" 
                          disabled={isResettingPassword}
                        />
                        <button
                          type="button"
                          className="absolute right-3 top-3 text-gray-400 hover:text-blue-500 transition-colors"
                          onClick={() => setShowResetConfirmPasswordField(!showResetConfirmPasswordField)}
                          tabIndex={-1}
                          disabled={isResettingPassword}
                        >
                          {showResetConfirmPasswordField ? (
                            <svg 
                              xmlns="http://www.w3.org/2000/svg" 
                              viewBox="0 0 24 24" 
                              fill="none" 
                              stroke="currentColor" 
                              strokeWidth="2" 
                              strokeLinecap="round" 
                              strokeLinejoin="round" 
                              className="h-4 w-4"
                            >
                              <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"></path>
                              <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"></path>
                              <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"></path>
                              <line x1="2" x2="22" y1="2" y2="22"></line>
                            </svg>
                          ) : (
                            <svg 
                              xmlns="http://www.w3.org/2000/svg" 
                              viewBox="0 0 24 24" 
                              fill="none" 
                              stroke="currentColor" 
                              strokeWidth="2" 
                              strokeLinecap="round" 
                              strokeLinejoin="round" 
                              className="h-4 w-4"
                            >
                              <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path>
                              <circle cx="12" cy="12" r="3"></circle>
                            </svg>
                          )}
                        </button>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <DialogFooter className="flex flex-col sm:flex-row sm:justify-between sm:space-x-2 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowResetPassword(false);
                    setShowOtpVerification(true);
                  }}
                  disabled={isResettingPassword}
                  className="mb-2 sm:mb-0"
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back
                </Button>
                <Button 
                  type="submit"
                  disabled={isResettingPassword}
                >
                  {isResettingPassword ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Updating Password...
                    </>
                  ) : (
                    "Update Password"
                  )}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default VendorAuthPage
