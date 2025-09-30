// pages/login.js
import { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import Link from "next/link";

export default function Login() {
  const [err, setErr] = useState("");
  const router = useRouter();

  axios.defaults.withCredentials = true;

  const [values, setValues] = useState({
    email: "",
    password: "",
  });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErr("");

    try {
      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/api/auth/login`, // ✅ use env var
        values,
        { withCredentials: true, timeout: 10000 }
      );

      console.log("AXIOS status:", res.status);
      console.log("AXIOS data:", res.data);

     if (res.status === 200 && res.data?.Status === 'Success') {
  const user = res.data.user || null;

  if (user) {
    localStorage.setItem("user", JSON.stringify(user)); // ✅ store user object
  }

  if (res.data.token) {
    localStorage.setItem("token", res.data.token); // ✅ store JWT separately
  }
 if (user?.role === "admin") {
    router.push("/admin/dashboard");
  }
  if (user?.role === "user") {
    router.push("/student/profile");
  }
   else {
    setErr("Only admins can access the admin dashboard.");
    return;
  }
  
  return;
}

      alert(res?.data?.Error || "Login failed");
    } catch (error) {
      console.error("Login error:", error);

      if (error.response) {
        if (error.response.status === 401) {
          setErr("Invalid email or password");
        } else {
          setErr(error.response.data?.Error || `Server ${error.response.status}`);
        }
      } else if (error.request) {
        setErr("No response from server. Check backend and CORS.");
      } else {
        setErr("Error: " + error.message);
      }
    }
  };

  return (
    <div className="sign_card">
      <div className="inner_card">
        <div className="cl-internal-x0fvpz">
          <h1 className="cl-headerTitle cl-internal-1g0ikjj">
            Sign in to Shoolini Skill
          </h1>
          <p className="cl-headerSubtitle">
            Welcome back! Please sign in to continue
          </p>
        </div>

        <div className="cl-main">
          <div className="cl-socialButtonsRoot cl-internal-kpc0nc">
            <div className="cl-socialButtons">
              <button className="cl-socialButtonsBlockButton" type="button">
                <span className="cl-internal-11tkpc3">
                  <span className="cl-internal-1jcbc2a">
                    <img
                      crossOrigin="anonymous"
                      srcSet="https://img.clerk.com/static/google.svg?width=80 1x, https://img.clerk.com/static/google.svg?width=160 2x"
                      src="https://img.clerk.com/static/google.svg?width=160"
                      className="cl-socialButtonsProviderIcon cl-providerIcon cl-socialButtonsProviderIcon__google cl-providerIcon__google"
                      alt="Sign in with Google"
                    />
                  </span>
                  <span className="cl-socialButtonsBlockButtonText">
                    Google
                  </span>
                </span>
              </button>
            </div>
          </div>

          <div className="cl-dividerRow cl-internal-ovdovs">
            <div className="cl-dividerLine"></div>
            <p className="cl-dividerText">or</p>
            <div className="cl-dividerLine"></div>
          </div>

          <form onSubmit={handleSubmit}>
            <input
              type="email"
              placeholder="Email"
              className="second zero-raduis text-left"
              value={values.email}
              onChange={(e) =>
                setValues({ ...values, email: e.target.value })
              }
              required
            />
            <input
              type="password"
              id="password"
              className="third zero-raduis text-left"
              name="password"
              placeholder="Password"
              value={values.password}
              onChange={(e) =>
                setValues({ ...values, password: e.target.value })
              }
              required
            />
            <div id="formFooter">
              <a className="underlineHover" href="#">
                Forgot Password?
              </a>
            </div>
            <button
              className="fourth zero-raduis btn btn-primary w-80"
              type="submit"
            >
              Login
            </button>
            <p className="text-center">
              You don't have an account? <Link href="/register">Register Now!</Link>
            </p>
          </form>

          {err && <div style={{ color: "red", marginTop: 12 }}>{err}</div>}
        </div>
      </div>
    </div>
  );
}
