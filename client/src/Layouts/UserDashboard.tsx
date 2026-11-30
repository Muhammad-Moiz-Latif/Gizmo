import { UserNavbar } from "../components/UserNavbar";
import { useEffect, useState } from "react";
import { Outlet, useParams } from "react-router-dom";

import { setCategories, setCategoriesLoading } from '../state/features/categoriesSlice';
import { AppDispatch, RootState } from '../state/store';
import { setDevices, setDevicesLoading } from '../state/features/devicesSlice';
import { setCartAsync } from '../state/features/cartSlice';
import { setWishListAsync } from '../state/features/wishSlice';
import { useDispatch, useSelector } from "react-redux";
import { Footer } from "../components/Footer";
import defaultImg from '../assets/user.png';
import { syncLocalStorage } from "../state/features/localwishSlice";
import { syncLocalCart } from "../state/features/localcartSlice";
import { AvatarSkeleton } from "../components/AvatarSkeleton";
import { getAvatarUrl } from "../utils/avatar";
import { api, withRetry } from "../utils/api";



export const UserDashboard = () => {
  const { UserId } = useParams<{ UserId?: string }>();
  const [image, setImage] = useState("");
  const [isImageLoading, setIsImageLoading] = useState(true);
  const dispatch = useDispatch<AppDispatch>();
  const categoriesFetched = useSelector((state: RootState) => state.category.hasFetched);
  const categoriesLoading = useSelector((state: RootState) => state.category.isLoading);
  const devicesFetched = useSelector((state: RootState) => state.device.hasFetched);
  const devicesLoading = useSelector((state: RootState) => state.device.isLoading);

  useEffect(() => {
    const pingServer = () => {
      void api.get('/status', { timeout: 10000 })
        .catch((error) => console.debug("Server keep-alive ping failed:", error.message));
    };

    pingServer();
    const intervalId = window.setInterval(pingServer, 10 * 60 * 1000);

    return () => window.clearInterval(intervalId);
  }, []);

  // Fetch once. The old effect re-ran whenever the list was empty, so an empty
  // result or a failed request refetched forever.
  useEffect(() => {
    if (categoriesFetched || categoriesLoading) return;
    const getCategories = async () => {
      dispatch(setCategoriesLoading(true));
      try {
        const response = await withRetry(() => api.get('/AdminDashboard/getCategory'));
        dispatch(setCategories(response.data));
      } catch (error) {
        console.error("Error fetching categories:", error);
        dispatch(setCategories([]));
      }
    };
    getCategories();
  }, [dispatch, categoriesFetched, categoriesLoading]);

  useEffect(() => {
    if (devicesFetched || devicesLoading) return;
    const getDevices = async () => {
      dispatch(setDevicesLoading(true));
      try {
        const response = await withRetry(() => api.get('/AdminDashboard/GetDevices'));
        dispatch(setDevices(response.data.fixedDevices));
      } catch (error) {
        console.error("Error fetching devices:", error);
        dispatch(setDevices([]));
      }
    };
    getDevices();
  }, [dispatch, devicesFetched, devicesLoading]);

  // Signed-in users: load avatar, cart and wishlist once per user.
  useEffect(() => {
    let cancelled = false;
    const getData = async () => {
      try {
        if (UserId != undefined) {
          const response = await api.get(`/UserDashboard/${UserId}`);
          if (!cancelled && response.data) {
            setImage(response.data.UserInfo.img);
          }
        } else {
          setImage(defaultImg);
        }
      } catch {
        if (!cancelled) setImage(defaultImg);
      } finally {
        if (!cancelled) setIsImageLoading(false);
      }
    }
    getData();

    if (UserId != undefined) {
      dispatch(setCartAsync({ UserId }));
      dispatch(setWishListAsync({ UserId }));
    }

    return () => { cancelled = true; };
  }, [UserId, dispatch]);

  useEffect(() => {
    if (UserId == undefined) {
      syncLocalStorage();
      syncLocalCart();
    }
  }, [UserId])

  useEffect(() => {
    window.scroll(0, 0);
  }, [])



  return (
    <div className="max-w-screen min-h-screen">
      {isImageLoading ? <div className="fixed right-4 top-4 z-[60]"><AvatarSkeleton /></div> : null}
      <UserNavbar ImageURl={getAvatarUrl(image)} />
      <Outlet />
      <Footer />
    </div>
  );
};
