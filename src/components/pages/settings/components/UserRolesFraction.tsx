import { COMPANY } from "@/consts/methods.consts";
import { COMPANY_TAGS } from "@/consts/tag.consts";
import { useFrappeGetCall, useFrappePostCall } from "frappe-react-hooks";
import { get } from "lodash";
import UserRolesComponent from "./user-roles-components/UserRolesComponent";
import { Separator } from "@/components/ui/separator";
import useIsLoading from "@/components/hooks/useIsLoading";
import { LoaderIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const UserRolesFraction = () => {
    const [userRolesState, setUserRolesState] = useState<Record<string, Record<string, boolean>>>({});
    const [changedUsers, setChangedUsers] = useState<Set<string>>(new Set());
    const [initialValues, setInitialValues] = useState<Record<string, Record<string, boolean>>>({});

    const { data, isLoading, isValidating } = useFrappeGetCall(
        COMPANY.GET_ALL_USERS_WITH_FSMS_ROLES,
        {},
        COMPANY_TAGS.GET_ALL_USERS_WITH_FSMS_ROLES,
        { keepPreviousData: true }
    );

    const { call: updateUserRoles, loading: updateLoading } = useFrappePostCall(
        COMPANY.UPDATE_USER_FSMS_ROLES,
        {
            invalidateKeys: [
                COMPANY_TAGS.GET_ROUTE_TREE,
                COMPANY_TAGS.GET_ALL_USERS_WITH_FSMS_ROLES,
                COMPANY_TAGS.GET_SIDEBAR_TREE,
                'SHADCN-ROUTES',
                'SHADCN-CONFIGURABLE-SIDEBAR'
            ]
        }
    );

    const userRoles = get(data, "message", []);
    const loading: boolean = useIsLoading(isLoading, isValidating);

    useEffect(() => {
        if (userRoles.length > 0) {
            const initialState = userRoles.reduce((acc: any, user: any) => {
                acc[user.email] = { ...user.roles };
                return acc;
            }, {});

            setUserRolesState(initialState);
            setInitialValues(initialState);
            setChangedUsers(new Set());
        }
    }, [userRoles]);

    const handleRoleChange = (userEmail: string, roleName: string, checked: boolean) => {

        setUserRolesState(prev => ({
            ...prev,
            [userEmail]: {
                ...prev[userEmail],
                [roleName]: checked
            }
        }));
        setChangedUsers(prev => new Set([...prev, userEmail]));
    };

    const handleSave = async () => {
        const changedUsersArray = Array.from(changedUsers);

        if (changedUsersArray.length === 0) {
            toast.info("No changes to save");
            return;
        }

        try {

            const usersPayload = changedUsersArray.map((userEmail) => {
                const userRoles = userRolesState[userEmail];
                const rolesPayload = Object.entries(userRoles).reduce((acc: any, [k, v]) => {
                    acc[k] = v ? 1 : 0;
                    return acc;
                }, {});

                return {
                    email: userEmail,
                    roles: rolesPayload
                };
            });

            await updateUserRoles({ users: usersPayload });

            toast.success("Successfully updated roles for users.");

            setInitialValues({ ...userRolesState });
            setChangedUsers(new Set());
        } catch (error) {
            toast.error("An error occurred while updating user roles");
        }
    };

    const hasChanges = changedUsers.size > 0;

    return (
        <div className="space-y-3">
            <div className="flex justify-between items-start">
                <div>
                    <h3 className="text-lg font-medium">User Role Settings</h3>
                    <p className="text-sm text-muted-foreground">
                        Configure user roles using the options below.
                    </p>
                </div>
                <Button
                    size="sm"
                    disabled={!hasChanges || updateLoading}
                    onClick={handleSave}
                    className="flex gap-2"
                    type="button"
                >
                    {updateLoading && <LoaderIcon className="animate-spin" />}
                    Save Changes
                </Button>
            </div>

            <div className="overflow-y-auto max-h-[calc(100vh-290px)]">
                {loading ? (
                    <div className="flex justify-center items-center">
                        <LoaderIcon className="animate-spin" />
                    </div>
                ) : (
                    userRoles?.map((user: any, index: number) => (
                        <div key={user.email} className="flex flex-col gap-3 mt-3">
                            {index !== 0 && <Separator />}
                            <UserRolesComponent
                                user={user}
                                values={userRolesState[user.email] || {}}
                                onRoleChange={handleRoleChange}
                            />
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default UserRolesFraction;