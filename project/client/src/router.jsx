import { createBrowserRouter } from "react-router-dom";
import App from "./App.jsx";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      {
        index: true,
        element: <main className="p-8">Project foundation is ready.</main>,
      },
      {
        path: "*",
        element: <main className="p-8">Page not found.</main>,
      },
    ],
  },
]);
