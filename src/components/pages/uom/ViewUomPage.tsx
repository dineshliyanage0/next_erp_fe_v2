import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import TupleCard from "@/components/common/tuple-card/TupleCard.tsx";
import TupleCardLine, {
    EditableTupleCardLineDropdownProps,
    EditableTupleCardLineTextProps
} from "@/components/common/tuple-card/TupleCardLine.tsx";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog.tsx";
import { useFormikX } from "@/components/hooks/useFormikX.tsx";
import { useSwrKey } from "@/components/hooks/useSwrKey";
import { useTabs } from "@/components/hooks/useTabs";
import { useTupleCardDirtyDetector } from "@/components/hooks/useTupleCardDirtyDetector";
import { trueFalseTypoMapper, yesNoOptions } from "@/consts/schema.consts";
import { UOM_TAGS } from "@/consts/tag.consts.ts";
import { dateFormatter, frappeErrorHandlerV2 } from "@/utils/utils.ts";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { keyInvalidator, useFrappeDeleteDoc, useFrappeGetDoc, useFrappeUpdateDoc } from "frappe-react-hooks";
import _, { get } from "lodash";
import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";

const ViewUomPage = () => {
    const { id } = useParams()
    const navigate = useNavigate()
    const swrKey = useSwrKey(UOM_TAGS.VIEW, id) as string

    const { showConfirmationDialog, hideConfirmationDialog } = useConfirmationDialog()

    const { data, isLoading } = useFrappeGetDoc("UOM", id, swrKey)
    const { updateDoc, loading } = useFrappeUpdateDoc()
    const { deleteDoc, loading: isDeleting } = useFrappeDeleteDoc()

    const onUpdateDoc = (values: any) => {
        if (id) {
            toast.promise(updateDoc('UOM', id, values), {
                loading: "Updating...",
                error: (error: Error) => {
                    return frappeErrorHandlerV2(error)
                },
                success(res) {
                    keyInvalidator([swrKey, UOM_TAGS.LIST])
                    return "UOM updated successfully";
                }
            });
        } else {
            toast.error("The document id cannot be found")
        }
    }

    const onDeleteDoc = () => {
        hideConfirmationDialog()
        toast.promise(deleteDoc("UOM", id), {
            loading: "Deleting...",
            error: (error: Error) => {
                return frappeErrorHandlerV2(error)
            },
            success() {
                navigate("/app/uom", { replace: true })
                return "UOM has been  Successfully deleted";
            }
        });
    }

    const formikX = useFormikX({
        initialValues: {},
        validationSchema: Yup.object({}),
        onSubmit: values => showConfirmationDialog({
            onConfirm: () => onUpdateDoc(values),
            description: "Are you sure, You want to update this document?"
        })
    })
    const formik = formikX.formik;

    useEffect(() => {
        if (!_.isEmpty(data)) {
            formik.setValues(data)
        }
    }, [JSON.stringify(data), isLoading])

    const editableConfigs = {
        supplier_name: {
            formikX,
            name: "supplier_name",
            type: "input",
        } as EditableTupleCardLineTextProps,
        must_be_whole_number: {
            formikX,
            name: "must_be_whole_number",
            type: "dropdown",
            options: yesNoOptions
        } as EditableTupleCardLineDropdownProps,
        enabled: {
            formikX,
            name: "enabled",
            type: "dropdown",
            options: yesNoOptions
        } as EditableTupleCardLineDropdownProps,
    }

    const pageActions: PageHeaderActions = [
        {
            text: "Save",
            onClick: formik.submitForm,
            isDisabled: !useTupleCardDirtyDetector(formikX.formik) || isDeleting,
            buttonVariant: "default"
        },
        {
            text: "Delete",
            onClick: () => showConfirmationDialog({
                onConfirm: () => onDeleteDoc(),
                description: "Are you sure, You want to delete this uom?"
            }),
            buttonVariant: "destructive",
            isDisabled: isDeleting
        },
    ]

    return (
        <>
            <PageHeader formik={formik} enableBackButton isLoading={isLoading || loading} title={id ?? ""} subtitle="UOM" actions={pageActions} />

            <div className="grid grid-cols-2 gap-3">
                <TupleCard isLoading={isLoading || loading} title="Supplier Information">
                    <TupleCardLine
                        title="UOM"
                        value={formik.values?.uom_name}
                    />

                    <TupleCardLine
                        title="Enable"
                        type="badge"
                        colorSchema={formik.values.enabled ? "green" : "red"}
                        editableConfig={editableConfigs.enabled}
                        value={get(trueFalseTypoMapper, formik.values?.enabled)}
                    />

                    <TupleCardLine
                        title="Must be whole number"
                        type="badge"
                        colorSchema={formik.values.must_be_whole_number ? "green" : "red"}
                        editableConfig={editableConfigs.must_be_whole_number}
                        value={get(trueFalseTypoMapper, formik.values?.must_be_whole_number)}
                    />
                </TupleCard>

                <TupleCard title="Document Information" isLoading={isLoading || loading}>
                    <TupleCardLine title="Created On" value={dateFormatter(data?.creation)} />
                    <TupleCardLine title="Modified On" value={dateFormatter(data?.modified)} />
                    <TupleCardLine title="Owner" value={data?.owner} />
                    <TupleCardLine title="Modified By" value={data?.modified_by} />
                </TupleCard>
            </div>

        </>
    )
}

export default ViewUomPage