import { BrowserRouter, Routes, Route } from "react-router";
import { Signup } from "./pages/Signup";
import { Signin } from "./pages/Signin";
import { Events } from "./pages/Events";
import { Profile } from "./pages/Profile";
import ProtectedRoute  from "./componenets/ProtectedRoute";
import { Markets } from "./pages/Market";

function App ()
{
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/events" element={<Events/>}/>
        <Route path="/events/:eventId" element={<Markets/>}/>
        <Route path="/signup" element={<Signup/>}/>
        <Route path="/signin" element={<Signin/>}/>

      <Route element={<ProtectedRoute />}>
        <Route path="/profile" element={<Profile />} />
      </Route>

      </Routes>
    </BrowserRouter>
  )
}

export default App;