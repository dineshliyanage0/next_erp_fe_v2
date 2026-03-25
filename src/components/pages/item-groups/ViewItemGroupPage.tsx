import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel";
import TupleCard from "@/components/common/tuple-card/TupleCard.tsx";
import TupleCardLine from "@/components/common/tuple-card/TupleCardLine.tsx";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog.tsx";
import { useFormikX } from "@/components/hooks/useFormikX.tsx";
import { useObjChange } from "@/components/hooks/useObjChange.ts";
import { htmlSanitizer } from "@/components/libs/libs";
import { ITEM_GROUP_TAGS } from "@/consts/tag.consts.ts";
import { dateFormatter } from "@/utils/utils.ts";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { useFrappeDeleteDoc, useFrappeGetDoc, useFrappeUpdateDoc } from "frappe-react-hooks";
import _ from "lodash";
import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";
import ItemGroupGlAccountDetermincationsTable from "./components/ItemGroupGlAccountDetermincationsTable";
import AssignedItemsTable from "./components/AssignedItemsTable";

const ViewItemGroupPage = () => {
    const { id } = useParams()
    const navigate = useNavigate()

    const { showConfirmationDialog, hideConfirmationDialog } = useConfirmationDialog()

    const {
        data,
        isLoading
    } = useFrappeGetDoc("Item Group", id, id ? id : null)
    const { deleteDoc, loading } = useFrappeDeleteDoc({ invalidateKeys: [ITEM_GROUP_TAGS.ITEM_GROUP] })
    const { updateDoc } = useFrappeUpdateDoc({ invalidateKeys: [id ?? ""] })

    // const countryList: Array<any> = _.get(data, "countries", [])

    const onUpdateDoc = (values: any) => {
        if (id) {
            toast.promise(updateDoc("Item Group", id, values), {
                loading: "Updating...",
                error: (error: Error) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success() {
                    return "details updated successfully";
                }
            });
        } else {
            toast.error("The document id cannot be found")
        }
    }
    const onDeleteDoc = () => {
        hideConfirmationDialog()
        toast.promise(deleteDoc("Item Group", id), {
            loading: "Deleting...",
            error: (error: Error) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return htmlSanitizer(err_msg?.message || "An error occurred");
            },
            success() {
                navigate("/app/item-group",{replace:true})
                return "Successfully deleted the document";
            }
        });
    }
    const formikX = useFormikX({
        initialValues: {},
        validationSchema: Yup.object({

        }),
        onSubmit: values => showConfirmationDialog({
            onConfirm: () => onUpdateDoc(values),
            description: "Are you sure, You want to update this document?"
        })
    })

    const formik = formikX.formik;

    const { isChanged, setInitialObj } = useObjChange(formik.values)

    useEffect(() => {
        if (!_.isEmpty(data)) {
            const values = {
                currency: data?.currency,
                buying: data?.buying,
                selling: data?.selling
            }
            formik.setValues(values)
            setInitialObj(values)
        }
    }, [JSON.stringify(data)])

    const pageActions: PageHeaderActions = [
        {
            text: "Save",
            onClick: formik.submitForm,
            isDisabled: !isChanged,
            buttonVariant: "default"
        },
        {
            text: "Delete",
            onClick: () => showConfirmationDialog({
                onConfirm: () => onDeleteDoc(),
                description: "Are you sure, You want to delete this document?"
            }),
            buttonVariant: "destructive"
        }
    ]

    return (
        <>
            <PageHeader formik={formik} enableBackButton isLoading={isLoading || loading} title={id ?? "___"} subtitle="Item Group"
                actions={pageActions} />

            <div className="grid grid-cols-2 gap-3">
                <TupleCard isLoading={isLoading || loading} title="Item Group Information">
                    <TupleCardLine title="Name" value={data?.name} />
                    <TupleCardLine title="Parent Item Group" value={data?.parent_item_group} />
                </TupleCard>

                <TupleCard isLoading={loading || isLoading} title="General Information">
                    <TupleCardLine title="Created On" value={dateFormatter(data?.creation)} />
                    <TupleCardLine title="Modified On" value={dateFormatter(data?.modified)} />
                    <TupleCardLine title="Owner" value={data?.owner} />
                    <TupleCardLine title="Modified By" value={data?.modified_by} />
                </TupleCard>
            </div>

            <Panel title="Assigned Items">
                <AssignedItemsTable id={id} />
            </Panel>
                <ItemGroupGlAccountDetermincationsTable id={id} />
        </>
    )
}

export default ViewItemGroupPage