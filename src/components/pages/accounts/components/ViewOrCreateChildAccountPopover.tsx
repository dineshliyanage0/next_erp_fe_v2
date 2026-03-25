import { Button } from "@/components/ui/button";
import {
    Popover,
    PopoverContent,
    PopoverTrigger
} from "@/components/ui/popover";
import { useNavigate } from "react-router-dom";
import useDisclosure from "@/components/hooks/useDisclosure";
import CreateChildAccountDialog from "./CreateChildAccountDialog";
import { useFrappeDeleteDoc } from "frappe-react-hooks";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog";
import { toast } from "sonner";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { htmlSanitizer } from "@/components/libs/libs";
import { get } from "lodash";
import { ACCOUNTS_TAG } from "@/consts/tag.consts";

const ViewOrCreateChildAccountPopover = ({ parentAccount, children }: any) => {
    const navigate = useNavigate();
    const { showConfirmationDialog } = useConfirmationDialog()

    const account = get(parentAccount, "name", "")

    const { deleteDoc, loading } = useFrappeDeleteDoc({ invalidateKeys: [ACCOUNTS_TAG.GET_ACCOUNT_TREE] })

    const createChildAccountDisclosure = useDisclosure()

    const onViewAccountClick = () => {
        navigate(`/app/accounts/${account}`)
    }

    const deleteAccount = () => {
        showConfirmationDialog(
            {
                title: "Delete Account?",
                description: "Are you sure you want to delete this Account?",
                onConfirm: () => {
                    toast.promise(deleteDoc("Account", account), {
                        loading: "Saving...",
                        error: (error: Error) => {
                            const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                            return htmlSanitizer(err_msg?.message || "An error occurred");
                        },
                        success(_res: any) {
                            return "Account deleted successfully!";
                        }
                    });
                },
            }
        )
    }

    return (
        <>
            <CreateChildAccountDialog
                createChildAccountDisclosure={createChildAccountDisclosure}
                parentAccountData={parentAccount}
            />

            <Popover>
                <PopoverTrigger asChild>
                    {children}
                </PopoverTrigger>
                <PopoverContent className="w-auto" side="bottom" align="start">
                    <div className="space-y-4">
                        <div>
                            <h4 className="font-medium leading-none">{parentAccount?.name}</h4>
                        </div>

                        <div className="grid grid-cols-3 gap-3">
                            <Button
                                size="sm"
                                onClick={onViewAccountClick}
                            >
                                View Account
                            </Button>

                            <Button
                                size="sm"
                                disabled={!parentAccount?.is_group}
                                onClick={createChildAccountDisclosure.onOpen}
                                className="flex gap-2"
                            >
                                Create Child Account
                            </Button>

                            <Button
                                size="sm"
                                disabled={loading}
                                onClick={() => deleteAccount()}
                                className="flex gap-2"
                                variant="destructive"
                            >
                                Delete Account
                            </Button>
                        </div>
                    </div>
                </PopoverContent>
            </Popover>
        </>
    );
};

export default ViewOrCreateChildAccountPopover;
