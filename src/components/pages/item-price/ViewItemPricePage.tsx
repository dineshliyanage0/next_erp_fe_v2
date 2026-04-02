import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader"
import TupleCard from "@/components/common/tuple-card/TupleCard"
import TupleCardLine, { EditableTupleCardLineTextProps } from "@/components/common/tuple-card/TupleCardLine"
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog"
import { useFormikX } from "@/components/hooks/useFormikX"
import useIsLoading from "@/components/hooks/useIsLoading"
import { useObjChange } from "@/components/hooks/useObjChange"
import { htmlSanitizer } from "@/components/libs/libs"
import { buyAndSellColorSchema, buyAndSellStatusMapper } from "@/consts/schema.consts"
import { ITEM_PRICE, PRICE_LIST_TAGS } from "@/consts/tag.consts"
import { currencyFormatter, dateFormatter, frappeErrorHandlerV2, getFormikUpdatedFields } from "@/utils/utils"
import { Error as Er } from "frappe-js-sdk/lib/frappe_app/types"
import { keyInvalidator, useFrappeDeleteDoc, useFrappeGetDoc, useFrappeUpdateDoc } from "frappe-react-hooks"
import { get, isEmpty, replace } from "lodash"
import { useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { toast } from "sonner"
import * as Yup from "yup"

export const ViewItemPricePage = () => {
    const { id } = useParams()
    const { showConfirmationDialog } = useConfirmationDialog()
    const { deleteDoc } = useFrappeDeleteDoc()

    const swrKey = `${ITEM_PRICE.VIEW}-${id}`

    const { updateDoc } = useFrappeUpdateDoc()
    const { data, isLoading, isValidating }: any = useFrappeGetDoc("Item Price", id, swrKey)

    const isPageLoading = useIsLoading(isLoading, isValidating)
    const navigate = useNavigate()

    const formikX = useFormikX({
        initialValues: {},
        validationSchema: Yup.object({
            price_list_rate: Yup.number().required("Rate is required"),
        }),
        onSubmit: () => {
            if (id) {
                let changes = getFormikUpdatedFields(formik)

                toast.promise(updateDoc("Item Price", id, changes), {
                    loading: "Saving...",
                    error: (error: Er) => {
                        const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                        return htmlSanitizer(err_msg?.message || "An error occurred");
                    },
                    success() {
                        keyInvalidator([swrKey, 'item-price-list-'])
                        return "Rate has been updated";
                    }
                });
            } else {
                toast.error("The document id cannot be found")
            }
        },
    })

    const formik = formikX.formik
    const { isChanged, setInitialObj } = useObjChange(formik.values)
    const isEditable = get(data, 'docstatus') == 0 ? true : false

    useEffect(() => {
        if (!isEmpty(data)) {
            formik.setValues(data)
            setInitialObj(data)
        }
    }, [data])

    const tupleCardConfig = {
        price_list_rate: {
            formikX,
            name: "price_list_rate",
            inputType: "number",
            editable: isEditable,
            type: "input"
        } as EditableTupleCardLineTextProps,
    }

    const onDeleteDoc = () => {
        toast.promise(deleteDoc("Item Price", id), {
            loading: "Deleting...",
            error: (error: Error) => {
                return frappeErrorHandlerV2(error)
            },
            success() {
                keyInvalidator([PRICE_LIST_TAGS.PRICE_LIST, PRICE_LIST_TAGS.PRICE_LIST_DETAILS,"item-price-list-"])
                navigate(-1)
                return "The item price was successfully deleted";
            }
        });
    }

    const onSaveHandler = () => {
        showConfirmationDialog({
            title: "Update Rate",
            description: "Are you sure, You want to update the rate?",
            onConfirm: formik.submitForm
        })
    }

    const onDeleteHandler = () => {
        showConfirmationDialog({
            title: "Update Rate",
            description: "Are you sure, You want to update the rate?",
            onConfirm: onDeleteDoc
        })
    }

    const pageActions: PageHeaderActions = [
        {
            text: "Save",
            isDisabled: data?.docstatus,
            onClick: onSaveHandler,
            buttonVariant: "default",
            hide: !(isChanged && data?.docstatus === 0)

        },
        {
            text: "Delete",
            isDisabled: data?.docstatus,
            onClick: onDeleteHandler,
            buttonVariant: "destructive",
            hide: !(data?.docstatus === 0)

        },
    ]

    return (
        <>
            <PageHeader
                formik={formik}
                enableBackButton
                isLoading={isPageLoading}
                title={get(formik, "values.name")}
                subtitle="Item Price"
                actions={pageActions}
            />

            <div className="grid grid-cols-2 gap-3">
                <TupleCard isLoading={isPageLoading} title="Item Information">

                    <TupleCardLine
                        title="Item Code"
                        value={get(formik, "values.item_code", "N/A")}
                    />

                    <TupleCardLine
                        title="Item Name"
                        value={get(formik, "values.item_name", "N/A")}
                    />

                    <TupleCardLine
                        type="badge"
                        colorSchema={buyAndSellColorSchema[data?.buying]}
                        title="Type"
                        value={buyAndSellStatusMapper[data?.buying]}
                    />

                    <TupleCardLine
                        title="Price List"
                        value={get(formik, "values.price_list", "N/A")}
                    />

                    <TupleCardLine
                        title="Valid From"
                        value={get(formik, "values.valid_from", "N/A")}
                    />

                    <TupleCardLine
                        editableConfig={tupleCardConfig.price_list_rate}
                        title="Rate"
                        value={currencyFormatter(get(formik, "values.price_list_rate", "N/A"))}
                    />

                </TupleCard>

                <TupleCard isLoading={isPageLoading} title="Document Information">

                    <TupleCardLine
                        title="Created On"
                        value={dateFormatter(get(formik, "values.creation"))}
                    />

                    <TupleCardLine
                        title="Modified On"
                        value={dateFormatter(get(formik, "values.modified"))}
                    />

                    <TupleCardLine
                        title="Owner"
                        value={get(formik, "values.owner")}
                    />

                    <TupleCardLine
                        title="Modified By"
                        value={get(formik, "values.modified_by")}
                    />

                </TupleCard>
            </div>
        </>
    )
}

export default ViewItemPricePage
