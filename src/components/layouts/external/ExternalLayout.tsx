import { SystemMsg } from "@/components/common/system/SystemMsg";
import { Outlet } from "react-router-dom"

const ExternalLayout = () => {
    return (
        <>
            <SystemMsg />
            <Outlet />
        </>
    )
}

export default ExternalLayout;