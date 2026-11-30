import type { ComponentType } from "react"
import { createBrowserRouter, Navigate, RouteObject, RouterProvider } from "react-router-dom"
import { Provider } from "react-redux"
import { Toaster } from "react-hot-toast"
import { store } from "./state/store"

// Always needed for the first paint of the storefront, so these stay in the main bundle.
import { UserDashboard } from "./Layouts/UserDashboard"
import { LandingPage } from "./pages/LandingPage"

// Everything else is loaded on demand, one chunk per route. Shoppers never download
// the admin dashboard, and the long static pages only load when they are opened.
const PageFallback = () => <div className="min-h-screen bg-[#f7f7f5]" />

const hydrateFallbackElement = <PageFallback />

/** Builds a route that loads its component the first time it is visited. */
const lazyRoute = (
  path: string,
  load: () => Promise<Record<string, unknown>>,
  exportName: string = "default"
): RouteObject => ({
  path,
  lazy: async () => ({ Component: (await load())[exportName] as ComponentType }),
})

// The storefront lives at both /dashboard (guest) and /dashboard/:UserId (signed in);
// both share this set of child routes.
const storefrontChildren = (): RouteObject[] => [
  { index: true, element: <LandingPage /> },
  lazyRoute("Category/:CategoryId", () => import("./pages/ProductsPage"), "ProductsPage"),
  lazyRoute("Device/:DeviceId", () => import("./pages/ProductPage"), "ProductPage"),
  lazyRoute("aboutus", () => import("./pages/AboutUs"), "AboutUs"),
  lazyRoute("faq", () => import("./pages/FAQ"), "FAQ"),
  lazyRoute("shipping&returns", () => import("./pages/Shipping&Returns"), "Shipping"),
  lazyRoute("terms&conditions", () => import("./pages/Terms&Conditions")),
  lazyRoute("privacypolicy", () => import("./pages/Privacypolicy")),
  lazyRoute("contactus", () => import("./pages/ContactUs")),
  lazyRoute("cart", () => import("./pages/ShoppingCart")),
  lazyRoute("checkout", () => import("./pages/CheckoutPage"), "CheckoutPage"),
  lazyRoute("wishlist", () => import("./pages/Wishlist"), "WishlistPage"),
]

const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to="/dashboard" replace />
  },
  {
    path: '/dashboard',
    element: <UserDashboard />,
    hydrateFallbackElement,
    children: storefrontChildren(),
  },
  {
    ...lazyRoute("Login", () => import("./Layouts/Login"), "Login"),
    hydrateFallbackElement,
  },
  {
    ...lazyRoute("success/:UserId/:SessionId", () => import("./components/SuccessTransaction"), "SuccessTransaction"),
    hydrateFallbackElement,
  },
  {
    path: 'dashboard/:UserId',
    element: <UserDashboard />,
    hydrateFallbackElement,
    children: [
      ...storefrontChildren(),
      lazyRoute("profile", () => import("./pages/Profile")),
    ],
  },
  {
    path: 'admindashboard',
    lazy: async () => ({ Component: (await import("./Layouts/AdminDashboard")).AdminDashboard }),
    hydrateFallbackElement,
    children: [
      { index: true, lazy: async () => ({ Component: (await import("./pages/AdminLandingPage")).default }) },
      lazyRoute("devices", () => import("./pages/AdminDevices"), "AdminDevices"),
      lazyRoute("devices/:id", () => import("./pages/AdminDevicePage"), "DeviceDetails"),
      lazyRoute("devices/editdevice/:id", () => import("./pages/EditDevice"), "EditDevice"),
      lazyRoute("users", () => import("./pages/AllUsers"), "AllUsers"),
      lazyRoute("approvals", () => import("./pages/ApprovalPage")),
      lazyRoute("categories", () => import("./pages/CategoriesPage")),
    ]
  }

])

export default function App() {
  return (
    <Provider store={store}>
      <Toaster position="top-center" toastOptions={{
        duration: 2000,
      }} />
      <RouterProvider router={router}></RouterProvider>
    </Provider>
  )
}
