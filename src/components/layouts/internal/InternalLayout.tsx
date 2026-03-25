import AuthenticatedPage from "@/components/common/authenticated-page";
import FrappeSocketContainer from "@/components/common/frappe-socket-container/FrappeSocketContainer";
import { SocketContainer } from "@/components/common/socket-container/SocketContainer";
import { useFrappeAuth } from "frappe-react-hooks";
import _ from "lodash";
import { Loader } from "lucide-react";
import { useEffect } from "react";
import { NavigateFunction, useNavigate } from "react-router";

const InternalLayout = () => {
    const navigate: NavigateFunction = useNavigate()
    const { currentUser, isValidating, isLoading } = useFrappeAuth({}, { realtimeUserValidation: true })
    const user = _.get(currentUser, "user", "Guest");
    const isAuthenticated = (user && user !== "Guest")

    useEffect(() => {
        if (!isValidating && !isLoading) {
            if (isAuthenticated) {
                // navigate("/app", { replace: true })
            } else {
                navigate("/", { replace: true })
                window.location.reload();
            }
        }
    }, [currentUser, isValidating, isLoading])

    if (isAuthenticated && !isValidating && !isLoading) {
        return (
            <>
                <SocketContainer>
                    <AuthenticatedPage />
                </SocketContainer>
                <FrappeSocketContainer />
            </>
        )
    }

    return (
        <div className="h-[100vh] w-full flex justify-center items-center">
            <Loader className="animate-spin duration-1000" />
        </div>
    )
}

export default InternalLayout;