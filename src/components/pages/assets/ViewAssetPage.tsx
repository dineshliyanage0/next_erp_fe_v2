import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader"
import TupleCard from "@/components/common/tuple-card/TupleCard"
import TupleCardLine from "@/components/common/tuple-card/TupleCardLine"
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog"
import { useFormikX } from "@/components/hooks/useFormikX"
import { useSwrKey } from "@/components/hooks/useSwrKey"
import { docStatusColorSchema, docStatusMapper } from "@/consts/schema.consts"
import { ASSESTS_TAG } from "@/consts/tag.consts"
import { currencyFormatter, dateFormatter, frappeErrorHandler, stringIsEmpty } from "@/utils/utils"
import { keyInvalidator, useFrappeDeleteDoc, useFrappeGetDoc, useFrappeUpdateDoc } from "frappe-react-hooks"
import { get } from "lodash"
import { useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { toast } from "sonner"
import * as Yup from "yup"

const ViewAssetPage = () => {
    const navigate = useNavigate()
    const { id } = useParams()

    const swrKey = id ? useSwrKey(ASSESTS_TAG.VIEW, [id]) : null

    const { showConfirmationDialog } = useConfirmationDialog()

    const { data, isLoading, isValidating } = useFrappeGetDoc("Asset", id, swrKey)
    const { updateDoc, loading: updating } = useFrappeUpdateDoc()
    const { deleteDoc, loading: deleting } = useFrappeDeleteDoc()

    const isPageLoading = isLoading || isValidating

    const formikX = useFormikX({
        initialValues: {
            relieving_date: "",
        },
        validationSchema: Yup.object().shape({
            date_of_birth: Yup.string().required("Date of birth is required"),
            date_of_joining: Yup.string().required("Date of joining is required"),
            gender: Yup.string().required("Gender is required"),
            relieving_date: Yup
                .string()
                .when("status", (status: any, schema) => {
                    if (status == "Left")
                        return schema.required("Relieving date is required")
                    return schema
                })
        }),
        onSubmit: () => {

        },
    })

    useEffect(() => {
        formikX.formik.setValues(data)
    }, [data])

    const onDeleteDoc = () => {
        toast.promise(deleteDoc("Asset", id), {
            loading: "Deleting...",
            error: (error: any) => {
                return frappeErrorHandler(error)

            },
            success() {
                keyInvalidator([ASSESTS_TAG.LIST])
                navigate('/app/asset', { replace: true })
                return "Asset has been deleted";
            }
        });
    }

    const onCancel = () => {
        if (!id) return

        toast.promise(updateDoc("Asset", id, { "docstatus": 2 }), {
            loading: "Cancelling...",
            error: (error: any) => {
                return frappeErrorHandler(error)

            },
            success() {
                keyInvalidator([swrKey as any, ASSESTS_TAG.LIST])
                return "Asset has been canceled";
            }
        });
    }

    const pageActions: PageHeaderActions = [
        {
            text: "Cancel",
            onClick: () => {
                showConfirmationDialog({
                    title: "Cancel Asset!",
                    description: "Are you sure, You want to cancel this asset?",
                    onConfirm: onCancel
                })
            },
            isDisabled: updating || deleting,
            hide: !(get(data, 'docstatus') == 1),
            buttonVariant: "destructive",
        }
    ]


    return (
        <>

            <PageHeader
                enableBackButton
                isLoading={isPageLoading}
                subtitle="Asset"
                status={docStatusMapper[get(data, 'docstatus')]}
                statusColorSchema={docStatusColorSchema[get(data, 'docstatus')]}
                title={get(data, "name", "")}
                actions={pageActions} />

            <div className="grid grid-cols-2 gap-3">
                <TupleCard isLoading={isPageLoading} title="Asset Information">
                    <TupleCardLine
                        type="link"
                        title="Item Code"
                        onLinkClick={() => { navigate(`/app/item-master/${get(data, 'item_code')}`) }}
                        value={get(data, "item_code", "")} />

                    <TupleCardLine
                        title="Item Name"
                        value={stringIsEmpty(get(data, "item_name", ""))} />

                    <TupleCardLine
                        title="Asset Name"
                        value={get(data, "asset_name", "")} />

                    <TupleCardLine type="link"
                        title="Purchase Receipt"
                        onLinkClick={() => { navigate(`/app/purchase-receipt/${get(data, 'purchase_receipt')}`) }}
                        value={get(data, "purchase_receipt", "N/A")} />

                    <TupleCardLine
                        title="Asset Quantity"
                        value={get(data, "asset_quantity", "N/A")} />

                    <TupleCardLine
                        title="Total Cost"
                        value={currencyFormatter(get(data, "total_asset_cost", "N/A"))} />
                </TupleCard>

                <TupleCard isLoading={isPageLoading} title="Document Information">
                    <TupleCardLine
                        type="badge"
                        colorSchema={docStatusColorSchema[get(data, 'docstatus')]}
                        title="Doc Status"
                        value={docStatusMapper[get(data, 'docstatus')]} />
                    <TupleCardLine title="Created On" value={dateFormatter(get(data, "creation"))} />
                    <TupleCardLine title="Modified On" value={dateFormatter(get(data, "modified"))} />
                    <TupleCardLine title="Owner" value={get(data, "owner")} />
                    <TupleCardLine title="Modified By" value={get(data, "modified_by")} />
                </TupleCard>
            </div>
        </>
    )
}

export default ViewAssetPage