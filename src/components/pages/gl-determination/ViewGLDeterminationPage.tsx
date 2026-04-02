import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import TupleCard from "@/components/common/tuple-card/TupleCard.tsx";
import TupleCardLine from "@/components/common/tuple-card/TupleCardLine.tsx";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog";
import { useSwrKey } from "@/components/hooks/useSwrKey";
import { GL_DETERMINATION } from "@/consts/methods.consts";
import { GL_ACCOUNT_DETERMINATION_TAGS } from "@/consts/tag.consts";
import { dateFormatter, frappeErrorHandlerV2, stringIsEmpty } from "@/utils/utils";
import { keyInvalidator, useFrappeDeleteDoc, useFrappeGetCall } from "frappe-react-hooks";
import { get } from "lodash";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

const ViewGLDeterminationPage = () => {
    const { id } = useParams()
    const navigate = useNavigate()
    const { showConfirmationDialog, hideConfirmationDialog } = useConfirmationDialog()

    const swrKey = useSwrKey(GL_ACCOUNT_DETERMINATION_TAGS.VIEW, id)

    const { data: _data, isLoading }: any = useFrappeGetCall(GL_DETERMINATION.GET_GL_DETERMINATION, { id }, swrKey)

    const data = get(_data, 'message')
    const { deleteDoc, loading: deleting } = useFrappeDeleteDoc()

    const type = get(data, 'type')
    const targetNavPath = type === 'Item' ? 'item-master' : 'item-group'
    const targetValue = type === 'Item' ? get(data, 'target_name') : get(data, 'target')

    const pageActions: PageHeaderActions = [
        {
            text: "Delete",
            onClick: () => showConfirmationDialog({
                onConfirm: () => onDeleteDoc(),
                description: "Are you sure, You want to delete this document?"
            }),
            buttonVariant: "destructive"
        },
    ]

    const onDeleteDoc = () => {
        toast.promise(deleteDoc("GL Account Determination", id), {
            loading: "Deleting...",
            error: (error: Error) => {
                return frappeErrorHandlerV2(error)
            },
            success() {
                keyInvalidator([
                    GL_ACCOUNT_DETERMINATION_TAGS.GET_ITEM_GROUP_GL_DETERMINATION_LIST,
                    GL_ACCOUNT_DETERMINATION_TAGS.GET_ITEM_GROUP_GL_DETERMINATION_LIST,
                    GL_ACCOUNT_DETERMINATION_TAGS.VIEW])
                navigate(-1)
                return "The gl account determination document has been successfully deleted";
            }
        });
    }

    return (
        <>
            <PageHeader
                enableBackButton
                isLoading={isLoading}
                title={id ? id : ''}
                subtitle="GL Account Determination"
                actions={pageActions}
            />

            <div className="grid grid-cols-2 gap-3">
                <TupleCard isLoading={isLoading} title="General Information">
                    <TupleCardLine
                        title="Type"
                        value={stringIsEmpty(get(data, 'type'))}
                    />

                    <TupleCardLine
                        title="Target"
                        type="link" onLinkClick={() => {
                            navigate(`/app/${targetNavPath}/${get(data, 'target')}`)
                        }}
                        value={stringIsEmpty(targetValue)}
                    />

                    <TupleCardLine
                        title="Income Account"
                        value={stringIsEmpty(get(data, 'income_account'))}
                    />

                    <TupleCardLine
                        title="Expense Account"
                        value={stringIsEmpty(get(data, 'expense_account'))}
                    />

                    <TupleCardLine
                        title="Stock Account"
                        value={stringIsEmpty(get(data, 'stock_account'))}
                    />

                </TupleCard>

                <TupleCard isLoading={isLoading} title="Document Information">
                    <TupleCardLine title="Created On" value={dateFormatter(get(data, 'creation'))} />
                    <TupleCardLine title="Modified On" value={dateFormatter(get(data, 'modified'))} />
                    <TupleCardLine title="Owner" value={get(data, 'owner')} />
                    <TupleCardLine title="Modified By" value={get(data, 'modified_by')} />
                </TupleCard>
            </div>
        </>
    )
}

export default ViewGLDeterminationPage
