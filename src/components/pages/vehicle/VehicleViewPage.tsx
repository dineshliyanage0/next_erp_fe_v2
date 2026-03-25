import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader"
import TupleCard from "@/components/common/tuple-card/TupleCard"
import TupleCardLine, { EditableTupleCardLineDropdownProps, EditableTupleCardLineTextProps } from "@/components/common/tuple-card/TupleCardLine"
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog"
import { useFormikX } from "@/components/hooks/useFormikX"
import useIsLoading from "@/components/hooks/useIsLoading"
import { SERVICE_MGT_TAGS, VEHICLE_TAGS } from "@/consts/tag.consts"
import { dateFormatter, getFormikUpdatedFields } from "@/utils/utils"
import { Error as Er } from "frappe-js-sdk/lib/frappe_app/types"
import { keyInvalidator, useFrappeDeleteDoc, useFrappeGetDoc, useFrappeUpdateDoc } from "frappe-react-hooks"
import { get, isEmpty } from "lodash"
import { useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { toast } from "sonner"
import { VEHICLE_FUEL_TYPE_LIST, VEHICLE_MANUFACTURER_LIST, VEHICLE_TYPE_LIST } from "./data"
import ServiceInvoiceList from "@/components/pages/vehicle/components/ServiceInvoiceList.tsx";

export const VehicleViewPage = () => {
    const navigate = useNavigate()
    const { id } = useParams()
    const swrKey = `${SERVICE_MGT_TAGS.GET_VEHICLE}-${id}`

    const { showConfirmationDialog } = useConfirmationDialog()

    const { data, isLoading, isValidating } = useFrappeGetDoc("Vehicle", id, swrKey)
    const { updateDoc } = useFrappeUpdateDoc({ invalidateKeys: [swrKey, SERVICE_MGT_TAGS.GET_VEHICLE_LIST] })
    const { deleteDoc } = useFrappeDeleteDoc({ invalidateKeys: [swrKey, SERVICE_MGT_TAGS.GET_VEHICLE_LIST] })

    const isPageLoading = useIsLoading(isLoading, isValidating)

    const formikX = useFormikX({
        initialValues: {},
        onSubmit: () => {
            if (id) {
                let changes = getFormikUpdatedFields(formik)

                toast.promise(updateDoc("Vehicle", id, changes), {
                    loading: "Updating...",
                    error: (error: Er) => {
                        const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                        return err_msg?.message || "An error occurred";
                    },
                    success() {
                        return "Vehicle successfully updated";
                    }
                });
            } else {
                toast.error("The document id cannot be found")
            }
        },
    })

    const onDeleteDoc = () => {
        toast.promise(deleteDoc("Vehicle", id), {
            loading: "Deleting...",
            error: (error: Er) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return err_msg?.message || "An error occurred";
            },
            success() {
                keyInvalidator([swrKey, VEHICLE_TAGS.SERVICE_INVOICE])
                navigate("/app/vehicle")
                return "Successfully deleted the vehicle";
            }
        });
    }

    const formik = formikX.formik

    useEffect(() => {
        if (!isEmpty(data)) {
            formik.setValues(data)
        }
    }, [data])

    const onOwnerClick = () => {
        const owner = get(formik, "values.custom_ownership")

        if (owner) {
            navigate(`/app/customer/${owner}`)
        }
    }

    const tupleCardConfig = {
        custom_type: {
            formikX,
            name: "custom_type",
            options: VEHICLE_TYPE_LIST,
            type: "dropdown"
        } as EditableTupleCardLineDropdownProps,
        make: {
            formikX,
            name: "make",
            options: VEHICLE_MANUFACTURER_LIST,
            type: "dropdown"
        } as EditableTupleCardLineDropdownProps,
        fuel_type: {
            formikX,
            name: "fuel_type",
            options: VEHICLE_FUEL_TYPE_LIST,
            type: "dropdown"
        } as EditableTupleCardLineDropdownProps,
        model: {
            formikX,
            name: "model",
            type: "input"
        } as EditableTupleCardLineTextProps,
    }

    const pageActions: PageHeaderActions = [
        {
            text: "Save",
            onClick: formik.submitForm,
            buttonVariant: "default",
        },
        {
            text: "Delete",
            onClick: () => showConfirmationDialog({
                onConfirm: onDeleteDoc,
                description: "Are you sure, You want to delete the vehicle?"
            }),
            buttonVariant: "destructive"
        }
    ]

    return (
        <>
            <PageHeader formik={formik} enableBackButton isLoading={isPageLoading} subtitle="Vehicle" title={get(formik, "values.name")} actions={pageActions} />

            <div className="grid grid-cols-2 gap-3">
                <TupleCard isLoading={isPageLoading} title="Vehicle Information">
                    <TupleCardLine title="Vehicle Name" value={get(formik, "values.name", "N/A")} />
                    <TupleCardLine type="link" onLinkClick={onOwnerClick} title="Owner" value={get(formik, "values.custom_ownership", "N/A")} />
                    <TupleCardLine editableConfig={tupleCardConfig.custom_type} title="Type" value={get(formik, "values.custom_type", "N/A")} />
                    <TupleCardLine editableConfig={tupleCardConfig.model} title="Model" value={get(formik, "values.model", "N/A")} />
                    <TupleCardLine editableConfig={tupleCardConfig.make} title="Manufacturer" value={get(formik, "values.make", "N/A")} />
                    <TupleCardLine editableConfig={tupleCardConfig.fuel_type} title="Fuel Type" value={get(formik, "values.fuel_type", "N/A")} />
                    <TupleCardLine title="Odometer Reading " value={`${get(formik, "values.last_odometer", "0")} km`} />
                </TupleCard>

                <TupleCard isLoading={isPageLoading} title="Document Information">
                    <TupleCardLine title="Created On" value={dateFormatter(get(formik, "values.creation"))} />
                    <TupleCardLine title="Modified On" value={dateFormatter(get(formik, "values.modified"))} />
                    <TupleCardLine title="Owner" value={get(formik, "values.owner")} />
                    <TupleCardLine title="Modified By" value={get(formik, "values.modified_by")} />
                </TupleCard>
            </div>

            <ServiceInvoiceList />
        </>
    )
}