import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import TupleCard from "@/components/common/tuple-card/TupleCard.tsx";
import TupleCardLine from "@/components/common/tuple-card/TupleCardLine.tsx";
import useDisclosure from "@/components/hooks/useDisclosure";
import { useSwrKey } from "@/components/hooks/useSwrKey";
import { ACCOUNT } from "@/consts/methods.consts";
import { trueFalseTypoMapper, yesNoColorSchemaV2 } from "@/consts/schema.consts";
import { ACCOUNTS_TAG } from "@/consts/tag.consts";
import { dateFormatter, stringIsEmpty } from "@/utils/utils";
import { useFrappeGetCall, useFrappePostCall } from "frappe-react-hooks";
import { get } from "lodash";
import { useNavigate, useParams } from "react-router-dom";
import MergeAccountDialog from "./components/MergeAccountDialog";
import UpdateAccountDialog from "./components/UpdateAccountDialog";
import { toast } from "sonner";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import useIsLoading from "@/components/hooks/useIsLoading";

const ViewAccountsPage = () => {
    const { id } = useParams()

    const navigate = useNavigate()

    const mergeAccountDisclosure = useDisclosure()
    const updateAccountDisclosure = useDisclosure()

    const { showConfirmationDialog, hideConfirmationDialog } = useConfirmationDialog()

    const swrKey = useSwrKey(ACCOUNTS_TAG.VIEW_ACCOUNT, id)

    const { data: _data, isLoading }: any = useFrappeGetCall(ACCOUNT.GET_ACCOUNT, { id }, swrKey)

    const { call: converttoNonGroupCall, loading: convertNonGroupLoading } = useFrappePostCall(ACCOUNT.CONVERT_ACCOUNT_TO_NON_GROUP, {
        invalidateKeys: [swrKey as any, ACCOUNTS_TAG.GET_ACCOUNT_TREE]
    })

    const { call: convertGroupCall, loading: convertGroupLoading } = useFrappePostCall(ACCOUNT.CONVERT_ACCOUNT_TO_GROUP, {
        invalidateKeys: [swrKey as any, ACCOUNTS_TAG.GET_ACCOUNT_TREE]
    })

    const loadingState = useIsLoading(isLoading, convertGroupLoading, convertNonGroupLoading)

    const data = get(_data, 'message')

    const converttoGroupHandler = () => {
        showConfirmationDialog({
            title: "Convert to Group Account",
            description: "Are you sure you want to convert this account to a group account?",
            onConfirm: () => {
                hideConfirmationDialog()
                toast.promise(convertGroupCall({ id }), {
                    loading: "Converting...",
                    error: (error: Error) => {
                        const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                        return err_msg?.message || "An error occurred";
                    },
                    success() {
                        return "Account has been converted to a group account";
                    }
                });
            }
        })
    }

    const converttoNonGroupHandler = () => {
        showConfirmationDialog({
            title: "Convert to Non-Group Account",
            description: "Are you sure you want to convert this account to a non-group account?",
            onConfirm: () => {
                hideConfirmationDialog()
                toast.promise(converttoNonGroupCall({ id }), {
                    loading: "Converting...",
                    error: (error: Error) => {
                        const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                        return err_msg?.message || "An error occurred";
                    },
                    success() {
                        return "Account has been converted to a non-group account";
                    }
                });
            }
        })
    }

    const pageActions: PageHeaderActions = [
        {
            text: "Convert to Group",
            onClick: converttoGroupHandler,
            buttonVariant: "default",
            hide: get(data, 'is_group', false)
        },
        {
            text: "Convert to Non Group",
            onClick: converttoNonGroupHandler,
            buttonVariant: "default",
            hide: !get(data, 'is_group', false)
        },
        {
            text: "Merge Account",
            onClick: mergeAccountDisclosure.onOpen,
            buttonVariant: "default"
        },
        {
            text: "Update Account",
            onClick: updateAccountDisclosure.onOpen,
            buttonVariant: "default"
        }
    ]

    return (
        <>
            <PageHeader
                enableBackButton
                isLoading={loadingState}
                title={id ? id : ''}
                subtitle="Accounting"
                actions={pageActions}
            />

            <MergeAccountDialog
                disclosure={mergeAccountDisclosure}
                oldAccount={get(data, 'name', '')}
            />

            <UpdateAccountDialog
                disclosure={updateAccountDisclosure}
                name={get(data, 'name', '')}
                account_number={get(data, 'account_number', '')}
                account_name={get(data, 'account_name', '')}
            />

            <div className="grid grid-cols-2 gap-3">
                <TupleCard isLoading={loadingState} title="Account Information">
                    <TupleCardLine
                        title="Account Name"
                        value={stringIsEmpty(get(data, 'account_name'))}
                    />

                    <TupleCardLine
                        title="Account Number"
                        value={stringIsEmpty(get(data, 'account_number'))}
                    />

                    <TupleCardLine
                        title="Parent Account"
                        type="link" onLinkClick={() => {
                            navigate(`/app/accounts/${get(data, 'parent_account')}`)
                        }}
                        value={stringIsEmpty(get(data, 'parent_account_name'))}
                    />

                    <TupleCardLine
                        title="Account Type"
                        value={stringIsEmpty(get(data, 'account_type'))}
                    />

                    <TupleCardLine
                        title="Rate"
                        value={
                            data?.tax_rate != null
                                ? `${data.tax_rate}%`
                                : 'N/A'
                        }
                    />

                    <TupleCardLine
                        title="Currency"
                        value={stringIsEmpty(get(data, 'account_currency'))}
                    />

                    <TupleCardLine
                        title="Balance Must be"
                        value={stringIsEmpty(get(data, 'balance_must_be'))}
                    />

                    <TupleCardLine
                        type="badge"
                        title="Disable"
                        colorSchema={get(yesNoColorSchemaV2, get(data, 'disabled', 'N/A'))}
                        value={get(trueFalseTypoMapper, get(data, 'disabled', 'N/A'))}
                    />

                    <TupleCardLine
                        type="badge"
                        title="Is Group"
                        colorSchema={get(yesNoColorSchemaV2, get(data, 'is_group', 'N/A'))}
                        value={get(trueFalseTypoMapper, get(data, 'is_group', 'N/A'))}
                    />

                </TupleCard>

                <TupleCard isLoading={loadingState} title="Document Information">
                    <TupleCardLine title="Created On" value={dateFormatter(get(data, 'creation'))} />
                    <TupleCardLine title="Modified On" value={dateFormatter(get(data, 'modified'))} />
                    <TupleCardLine title="Owner" value={get(data, 'owner')} />
                    <TupleCardLine title="Modified By" value={get(data, 'modified_by')} />
                </TupleCard>
            </div>
        </>
    )
}

export default ViewAccountsPage