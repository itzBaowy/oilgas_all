import { Outlet } from "react-router-dom";
import CommonLayout from "./CommonLayout";

//BẠN KHÔNG CÓ QUYỀN CHỈNH SỬA FILE NÀY - LIÊN HỆ LEADER NẾU CÓ VẤN ĐỀ
export default function Layout() {
  return (
    <CommonLayout>
      <Outlet />
    </CommonLayout>
  );
}
