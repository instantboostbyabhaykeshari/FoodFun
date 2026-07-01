import { useEffect, useState } from "react";

export function useDeliveryLocation() {
  const [address, setAddress] = useState(
    () => localStorage.getItem("deliveryAddress") || ""
  );

  useEffect(() => {
    const sync = () => setAddress(localStorage.getItem("deliveryAddress") || "");
    window.addEventListener("storage", sync);
    window.addEventListener("ff-location-updated", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("ff-location-updated", sync);
    };
  }, []);

  return address;
}

export function saveDeliveryLocation(address) {
  localStorage.setItem("deliveryAddress", address);
  window.dispatchEvent(new Event("ff-location-updated"));
}
