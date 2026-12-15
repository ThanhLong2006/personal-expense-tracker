import React from "react";
import {
  FaHouse,
  FaCartShopping,
  FaBurger,
  FaCarSide,
  FaGamepad as FaGamepadSolid,
  FaHeartPulse,
  FaGifts,
  FaBookOpen,
  FaHeadphones,
  FaCameraRetro,
  FaPlaneUp,
  FaShirt,
  FaDesktop,
  FaMoneyBills,
  FaMugHot,
  FaBusSimple,
  FaVideo,
  FaUserGraduate,
  FaKitMedical,
  FaFolder,
} from "react-icons/fa6";
import {
  FaUtensils,
  FaCar,
  FaGamepad,
  FaHome,
  FaShoppingCart,
  FaHeart,
  FaGift,
  FaBook,
  FaMusic,
  FaCamera,
  FaPlane,
  FaTshirt,
  FaLaptop,
  FaMoneyBill,
  FaCoffee,
  FaBus,
  FaFilm,
  FaGraduationCap,
  FaMedkit,
} from "react-icons/fa";

export type IconComponentType = React.ComponentType<{ className?: string; size?: number }>;

export const AVAILABLE_CATEGORY_ICONS: {
  name: string;
  component: IconComponentType;
  label: string;
}[] = [
  { name: "FaUtensils", component: FaBurger, label: "Ăn uống" },
  { name: "FaCar", component: FaCarSide, label: "Xe cộ" },
  { name: "FaGamepad", component: FaGamepadSolid, label: "Giải trí" },
  { name: "FaHome", component: FaHouse, label: "Nhà cửa" },
  { name: "FaShoppingCart", component: FaCartShopping, label: "Mua sắm" },
  { name: "FaHeart", component: FaHeartPulse, label: "Sức khỏe" },
  { name: "FaGift", component: FaGifts, label: "Quà tặng" },
  { name: "FaBook", component: FaBookOpen, label: "Giáo dục" },
  { name: "FaMusic", component: FaHeadphones, label: "Âm nhạc" },
  { name: "FaCamera", component: FaCameraRetro, label: "Nhiếp ảnh" },
  { name: "FaPlane", component: FaPlaneUp, label: "Du lịch" },
  { name: "FaTshirt", component: FaShirt, label: "Thời trang" },
  { name: "FaLaptop", component: FaDesktop, label: "Công nghệ" },
  { name: "FaMoneyBill", component: FaMoneyBills, label: "Tiền bạc" },
  { name: "FaCoffee", component: FaMugHot, label: "Cà phê" },
  { name: "FaBus", component: FaBusSimple, label: "Giao thông" },
  { name: "FaFilm", component: FaVideo, label: "Phim ảnh" },
  { name: "FaGraduationCap", component: FaUserGraduate, label: "Học tập" },
  { name: "FaMedkit", component: FaKitMedical, label: "Y tế" },
];

const ICON_MAP: Record<string, IconComponentType> = {
  FaUtensils: FaBurger,
  FaBurger: FaBurger,
  FaCar: FaCarSide,
  FaCarSide: FaCarSide,
  FaGamepad: FaGamepadSolid,
  FaHome: FaHouse,
  FaHouse: FaHouse,
  FaShoppingCart: FaCartShopping,
  FaCartShopping: FaCartShopping,
  FaHeart: FaHeartPulse,
  FaHeartPulse: FaHeartPulse,
  FaGift: FaGifts,
  FaGifts: FaGifts,
  FaBook: FaBookOpen,
  FaBookOpen: FaBookOpen,
  FaMusic: FaHeadphones,
  FaHeadphones: FaHeadphones,
  FaCamera: FaCameraRetro,
  FaCameraRetro: FaCameraRetro,
  FaPlane: FaPlaneUp,
  FaPlaneUp: FaPlaneUp,
  FaTshirt: FaShirt,
  FaShirt: FaShirt,
  FaLaptop: FaDesktop,
  FaDesktop: FaDesktop,
  FaMoneyBill: FaMoneyBills,
  FaMoneyBills: FaMoneyBills,
  FaCoffee: FaMugHot,
  FaMugHot: FaMugHot,
  FaBus: FaBusSimple,
  FaBusSimple: FaBusSimple,
  FaFilm: FaVideo,
  FaVideo: FaVideo,
  FaGraduationCap: FaUserGraduate,
  FaUserGraduate: FaUserGraduate,
  FaMedkit: FaKitMedical,
  FaKitMedical: FaKitMedical,
  FaFolder: FaFolder,
};

// Map fallback theo tên fa4
[
  FaUtensils,
  FaCar,
  FaGamepad,
  FaHome,
  FaShoppingCart,
  FaHeart,
  FaGift,
  FaBook,
  FaMusic,
  FaCamera,
  FaPlane,
  FaTshirt,
  FaLaptop,
  FaMoneyBill,
  FaCoffee,
  FaBus,
  FaFilm,
  FaGraduationCap,
  FaMedkit,
].forEach((ic) => {
  if (ic.name && !ICON_MAP[ic.name]) {
    ICON_MAP[ic.name] = ic;
  }
});

interface CategoryIconProps {
  icon?: string | null;
  className?: string;
}

export const CategoryIcon: React.FC<CategoryIconProps> = ({ icon, className = "w-5 h-5" }) => {
  if (!icon) {
    return <FaFolder className={className} />;
  }
  const Comp = ICON_MAP[icon];
  if (Comp) {
    return <Comp className={className} />;
  }
  // Nếu là emoji hoặc ký tự ngắn (không phải tên class Fa...)
  if (!icon.startsWith("Fa")) {
    return <span className="leading-none text-base flex items-center justify-center">{icon}</span>;
  }
  return <FaBurger className={className} />;
};

export default CategoryIcon;
