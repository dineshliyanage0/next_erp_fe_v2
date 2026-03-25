import { Button } from "@/components/ui/button";
import {
    Popover,
    PopoverContent,
    PopoverTrigger
} from "@/components/ui/popover";
import { useFrappeGetCall, useFrappePostCall } from "frappe-react-hooks";
import { toast } from "sonner";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { htmlSanitizer } from "@/components/libs/libs";
import { get } from "lodash";
import { COMPANY_TAGS } from "@/consts/tag.consts";
import { LoaderIcon } from "lucide-react";
import { COMPANY } from "@/consts/methods.consts";
import { useEffect, useState } from "react";
import Select from 'react-select'
import _ from "lodash";
import { useSwrKey } from "@/components/hooks/useSwrKey";
import useIsLoading from "@/components/hooks/useIsLoading";

const SidebarItemPopOver = ({ data, children }: any) => {

    const [roles, setRoles] = useState<{ label: string; value: string }[]>([]);
    const [popoverOpen, setPopoverOpen] = useState(false);

    const id = get(data, 'name', "")
    const label = get(data, 'label', "")

    const permissionSwrKey = useSwrKey(COMPANY_TAGS.GET_SIDEBAR_PERMISSION, [id])

    const { data: _permissionData, isLoading: sidebarPermissionLoading }: any = useFrappeGetCall(COMPANY.GET_SIDEBAR_PERMISSION,
        { id: id }, permissionSwrKey);

    const { data: _data, isLoading, isValidating }: any = useFrappeGetCall(COMPANY.GET_FSMS_ROLE_LIST,
        {}, COMPANY_TAGS.USER_ROLE_LIST);

    const { call, loading: updateSidebarLoading } = useFrappePostCall(COMPANY.UPDATE_SIDEBAR_PERMISSION, {
        invalidateKeys: [
            COMPANY_TAGS.GET_SIDEBAR_TREE,
            permissionSwrKey as any,
            'SHADCN-ROUTES',
            'SHADCN-CONFIGURABLE-SIDEBAR'
        ]
    })

    const loading: boolean = useIsLoading(sidebarPermissionLoading, isLoading, isValidating, updateSidebarLoading)

    const permissionData = get(_permissionData, 'message', {})
    const rolesList = get(_data, 'message', [])

    const onSavePermission = () => {
        toast.promise(call({ roles, id, label }), {
            loading: "Saving",
            error: (error: Error) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return htmlSanitizer(err_msg?.message || "An error occurred");
            },
            success() {
                setPopoverOpen(false);
                return "Sidebar navigation permissions updated successfully.";
            }
        });
    }

    useEffect(() => {
        if (!_.isEmpty(permissionData)) {

            const backendRoles = get(permissionData, 'roles', []);
            const formattedRoles = backendRoles.map((role: any) => ({
                label: role,
                value: role,
            }));
            setRoles(formattedRoles);
        }
    }, [JSON.stringify(permissionData)])

    return (
        <>
            <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
                <PopoverTrigger asChild>{children}</PopoverTrigger>

                <PopoverContent
                    side="bottom"
                    align="start"
                    className="w-[500px] max-h-[90vh] rounded-lg shadow-lg z-50 bg-background"
                >
                    <div className="mb-4">
                        <h2 className="text-lg font-semibold">{label}</h2>
                        <p className="text-sm text-muted-foreground">Set user roles and save</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 overflow-y-auto max-h-[60vh] pb-20">
                        <div className="col-span-2">
                            <label className="block mb-1 text-sm font-medium">Roles</label>
                            <Select
                                isMulti
                                value={roles}
                                name="roles"
                                menuPortalTarget={typeof window !== "undefined" ? document.body : null}
                                menuPosition="fixed"
                                styles={{
                                    control: (base, state) => ({
                                        ...base,
                                        boxShadow: state.isFocused ? "none" : base.boxShadow,
                                        borderColor: state.isFocused ? "gray" : base.borderColor,
                                        minHeight: "36px",
                                        "&:hover": { borderColor: "gray" },
                                    }),
                                    menu: (base) => ({
                                        ...base,
                                        zIndex: 9999,
                                    }),
                                    menuPortal: (base) => ({
                                        ...base,
                                        zIndex: 9999,
                                    }),
                                    option: (base, { isFocused }) => ({
                                        ...base,
                                        backgroundColor: isFocused ? "#f3f4f6" : "white",
                                        color: "black",
                                    }),
                                }}
                                classNames={{
                                    container: () =>
                                        "w-full border border-gray-200 !rounded-md z-[10000] focus:outline-none",
                                }}
                                onChange={(selectedOptions) => {
                                    setRoles([...selectedOptions]);
                                }}
                                options={rolesList}
                                classNamePrefix="select"
                            />
                        </div>
                    </div>

                    <div className="absolute bottom-6 right-6 left-6 flex justify-end gap-2 bg-background pt-4">
                        <Button
                            onClick={() => setPopoverOpen(false)}
                            variant="destructive"
                            type="button"
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={onSavePermission}
                            disabled={loading}
                            type="submit"
                            className="flex gap-2"
                        >
                            {loading && <LoaderIcon className="animate-spin w-4 h-4" />}
                            Save Changes
                        </Button>
                    </div>
                </PopoverContent>
            </Popover>
        </>
    );
};

export default SidebarItemPopOver;
