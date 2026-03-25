import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import TupleCard from "@/components/common/tuple-card/TupleCard.tsx";
import TupleCardLine from "@/components/common/tuple-card/TupleCardLine.tsx";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog";
import { htmlSanitizer } from "@/components/libs/libs";
import { ITEM_PRICE_UPDATE } from "@/consts/methods.consts";
import { docStatusColorSchema, docStatusMapper } from "@/consts/schema.consts";
import { ITEM_PRICE_UPDATE_TAGS } from "@/consts/tag.consts";
import { currencyFormatter, dateFormatter, frappeErrorHandler } from "@/utils/utils";
import { keyInvalidator, useFrappeDeleteDoc, useFrappeGetCall, useFrappeUpdateDoc } from "frappe-react-hooks";
import { get } from "lodash";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

const ViewItemPriceUpdatePage = () => {
    const { id } = useParams()
    const navigate = useNavigate()
    const swrKey = 'pump' + id

    const { showConfirmationDialog } = useConfirmationDialog()

    const { deleteDoc, loading: deleting } = useFrappeDeleteDoc({ invalidateKeys: [ITEM_PRICE_UPDATE_TAGS.LIST] })
    const { updateDoc, loading: updating } = useFrappeUpdateDoc({ invalidateKeys: [ITEM_PRICE_UPDATE_TAGS.LIST, swrKey] })
    const { data: _data, isLoading }: any = useFrappeGetCall(ITEM_PRICE_UPDATE.GET, { id },
        swrKey
    )

    const data = get(_data, 'message')
    const showLoading = deleting || updating || isLoading
    const docStatus = get(data, 'docstatus')

    const onDeleteDoc = () => {
        if (id) {
            toast.promise(deleteDoc("Item Price Update", id), {
                loading: "Deleting...",
                error: (error: any) => {
                    return htmlSanitizer(frappeErrorHandler(error) || "An error occurred");
                },
                success() {
                    navigate("/app/update-item-price")
                    keyInvalidator([ITEM_PRICE_UPDATE_TAGS.LIST, 'item-price-list-'])
                    return "Item price update document is deleted successfully";
                },
            });
        } else {
            toast.error("The document id cannot be found")
        }
    }

    const onUpdateDoc = (values: any) => {
        const is_cancelling = values?.docstatus === 2
        if (id) {
            toast.promise(updateDoc("Item Price Update", id, values), {
                loading: is_cancelling ? "Cancelling" : 'Submitting',
                error: (error: any) => {
                    return htmlSanitizer(frappeErrorHandler(error) || "An error occurred");
                },
                success() {
                    keyInvalidator([ITEM_PRICE_UPDATE_TAGS.LIST, 'item-price-list-'])
                    return is_cancelling ? "Item price update document is canceled successfully" : "Item price update document is submitted successfully";
                },
                finally() {
                    return
                }
            });
        } else {
            toast.error("The document id cannot be found")
        }
    }


    const pageActions: PageHeaderActions = [
        {
            text: "Submit",
            onClick: () => {
                showConfirmationDialog({
                    onConfirm: () => { onUpdateDoc({ docstatus: 1 }) },
                })
            },
            hide: !Boolean(docStatus === 0),
            isLoading: updating,
            buttonVariant: 'default'
        },
        {
            text: "Delete",
            onClick: () => {
                showConfirmationDialog({
                    title: "Delete Item Price Update",
                    description: "Are you sure you want to delete this document?",
                    onConfirm: onDeleteDoc
                })
            },
            hide: !Boolean(docStatus === 0),
            isLoading: deleting,
            buttonVariant: 'destructive'
        },
        {
            text: "Cancel",
            onClick: () => {
                showConfirmationDialog({
                    onConfirm: () => { onUpdateDoc({ docstatus: 2 }) },
                })
            },
            hide: Boolean(docStatus === 2 || docStatus === 0),
            isLoading: updating,
            buttonVariant: 'default'
        },
    ]

    return (
        <>
            <PageHeader enableBackButton isLoading={showLoading} title={id ? id : ''} subtitle="Stock"
                actions={pageActions} />

            <div className="grid grid-cols-2 gap-3">
                <TupleCard isLoading={showLoading} title="Basic Information">
                    <TupleCardLine title="Type"
                        value={get(data, 'type')} />
                    <TupleCardLine type="link" onLinkClick={() => {
                        navigate(`/app/item-master/${get(data, 'item')}`)
                    }} title="Item Code" value={get(data, 'item')} />
                    <TupleCardLine title="Item Name"
                        value={get(data, 'item_name')} />
                    <TupleCardLine title="Posting Date"
                        value={get(data, 'posting_date')} />
                    <TupleCardLine title="New Price"
                        value={currencyFormatter(get(data, 'new_price'))} />
                </TupleCard>

                <TupleCard isLoading={showLoading} title="Document Information">
                    <TupleCardLine type="badge" colorSchema={get(docStatusColorSchema, get(data, 'docstatus'))}
                        title="Document Status" value={get(docStatusMapper, get(data, 'docstatus'))} />
                    <TupleCardLine title="Created On" value={dateFormatter(get(data, 'creation'))} />
                    <TupleCardLine title="Modified On" value={dateFormatter(get(data, 'modified'))} />
                    <TupleCardLine title="Owner" value={get(data, 'owner')} />
                    <TupleCardLine title="Modified By" value={get(data, 'modified_by')} />
                </TupleCard>
            </div>
        </>
    )
}

export default ViewItemPriceUpdatePage