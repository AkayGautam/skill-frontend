import axios from 'axios';
import { useState } from 'react';
import { useRouter } from 'next/router';

const Register = () => {
  const router = useRouter();

  const [values, setValues] = useState({
    name: '',
    email: '',
    password: ''
  });

  const handleSubmit = async (event) => {
    event.preventDefault();
    console.log('handleSubmit fired with', values);

    try {
      const res = await axios.post(
        'http://localhost:5000/api/auth/register', // ✅ fixed endpoint
        values,
        { withCredentials: true, timeout: 15000 }
      );

      console.log('AXIOS: status=', res.status);
      console.log('AXIOS: headers=', res.headers);
      console.log('AXIOS: data=', res.data);

      if ((res.status === 200 || res.status === 201) && res.data?.Status === 'Success') {
        console.log('Registration successful — redirecting to /login');
        router.push('/login');
        return;
      }

      if (res.status === 204) {
        console.log('Received 204 — treating as success for now');
        router.push('/login');
        return;
      }

      alert(res?.data?.Error || res?.data?.message || `Registration failed (status ${res.status})`);
    } catch (err) {
      console.error('Registration error (axios):', err);

      if (err.response) {
        console.log('Server responded:', err.response.status, err.response.data);

        if (err.response.status === 409) {
          alert('Email already registered');
        } else {
          alert(err.response.data?.Error || `Server error: ${err.response.status}`);
        }
      } else if (err.request) {
        console.log('No response received. err.request:', err.request);
        alert('No response from server. Check backend and CORS settings (credentials: include).');
      } else {
        alert('Error: ' + err.message);
      }
    }
  };

  return (
    <>
      <section className="vh-100">
        <div className="container h-100">
          <div className="row d-flex justify-content-center align-items-center h-100">
            <div className="col-lg-12 col-xl-11">
              <div className="card text-black">
                <div className="card-body p-md-5">
                  <div className="row justify-content-center">
                    <div className="col-md-10 col-lg-6 col-xl-5 order-2 order-lg-1">
                      <p className="text-center h1 fw-bold mb-5 mx-1 mx-md-4 mt-4">Sign up</p>

                      <form className="mx-1 mx-md-4" onSubmit={handleSubmit}>
                        <div className="d-flex flex-row align-items-center mb-4">
                          <i className="fas fa-user fa-lg me-3 fa-fw"></i>
                          <div className="form-outline flex-fill mb-0">
                            <input
                              type="text"
                              id="form3Example1c"
                              className="form-control"
                              value={values.name}
                              onChange={e => setValues({ ...values, name: e.target.value })}
                            />
                            <label className="form-label" htmlFor="form3Example1c">Your Name</label>
                          </div>
                        </div>

                        <div className="d-flex flex-row align-items-center mb-4">
                          <i className="fas fa-envelope fa-lg me-3 fa-fw"></i>
                          <div className="form-outline flex-fill mb-0">
                            <input
                              type="email"
                              id="form3Example3c"
                              className="form-control"
                              value={values.email}
                              onChange={e => setValues({ ...values, email: e.target.value })}
                            />
                            <label className="form-label" htmlFor="form3Example3c">Your Email</label>
                          </div>
                        </div>

                        <div className="d-flex flex-row align-items-center mb-4">
                          <i className="fas fa-lock fa-lg me-3 fa-fw"></i>
                          <div className="form-outline flex-fill mb-0">
                            <input
                              type="password"
                              id="form3Example4c"
                              className="form-control"
                              value={values.password}
                              onChange={e => setValues({ ...values, password: e.target.value })}
                            />
                            <label className="form-label" htmlFor="form3Example4c">Password</label>
                          </div>
                        </div>

                        <div className="d-flex justify-content-center mx-4 mb-3 mb-lg-4">
                          <button type="submit" className="btn btn-primary btn-lg">Register</button>
                        </div>
                      </form>

                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Register;
