import { USER } from "@/consts/methods.consts";
import { setUser } from "@/store/reducers/common/common-store";
import { useLocalStorage } from "@uidotdev/usehooks";
import clsx from "clsx";
import { useFrappeGetCall } from "frappe-react-hooks";
import { get, isEmpty } from "lodash";
import { useEffect } from "react";
import { useDispatch } from "react-redux";

const OrgInformation = ({ powerUser }: { powerUser: boolean }) => {
    const dispatch = useDispatch()
    const orgDetails = useLocalStorage("organization_details")

    const { data } = useFrappeGetCall(USER.GET)
    const userDetails = get(data, "message", {})

    const user = get(userDetails, "user")
    const company = get(userDetails, "company", "N/A")

    useEffect(() => {
        if (data) {
            dispatch(setUser(userDetails))
        }
    }, [data]);

    return (
        <>
            {orgDetails && !isEmpty(orgDetails) && (
                <div className={clsx("rounded bg-green-200 p-1 px-2", powerUser && "!bg-orange-200 cursor-pointer")}>
                    <p className="text-xs select-none drop-shadow-md">{user}</p>
                    <p className="text-[9px] select-none text-gray-800 drop-shadow-md">{company}</p>
                </div>
            )}
        </>
    );
};

export default OrgInformation;