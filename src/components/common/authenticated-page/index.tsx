import { ConfigurableSideBar } from "@/components/common/configurable-sidebar/ConfigurableSideBar.tsx";
import { useMediaQuery } from "@uidotdev/usehooks";
import clsx from "clsx";
import { Outlet } from "react-router-dom";
import { Search } from "./components/Search";
import { UserNav } from "./components/UserNav";
import { SystemMsg } from "../system/SystemMsg";
import { NotificationPanel } from "../notification-panel/NotificationPanel";
import { PageProvider } from "../page-provider/PageProvider";

export default function AuthenticatedPage() {
    const isSmallDevice: boolean = useMediaQuery("only screen and (max-width : 768px)");

    return (
        <>
            <aside id="cta-button-sidebar"
                className={clsx('fixed box-border top-0 left-0 z-40 h-screen transition-all duration-500', !isSmallDevice ? 'w-64' : 'w-0')}
                aria-label="Sidebar">
                <div className="h-full border-r border-gray-300 py-2 overflow-y-auto bg-white">
                    <ConfigurableSideBar />
                    {/* <SideBar /> */}
                </div>
            </aside>

            <div className={clsx('transition-all duration-500', !isSmallDevice ? 'ml-64' : 'ml-0')}>
                <SystemMsg />
                <div className="border-b h-[64px] bg-white border-b-gray-300 flex items-center justify-between px-3">
                    <Search />
                    <div className="flex items-center gap-3">
                        <NotificationPanel app="base-app" />
                        <UserNav />
                    </div>
                </div>
                <div className="bg-[#f1f1f1] w-full h-full relative">
                    <div className="p-3 h-[calc(100vh-65px)] overflow-y-auto">
                        <PageProvider appName="base-app">
                            <Outlet />
                        </PageProvider>
                    </div>
                </div>
            </div>
        </>
    )
}
