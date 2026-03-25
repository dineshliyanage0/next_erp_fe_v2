import PageHeader, {PageHeaderActions} from "@/components/common/page-header/PageHeader.tsx";
import TupleCard from "@/components/common/tuple-card/TupleCard.tsx";
import TupleCardLine, {EditableTupleCardLineDropdownProps} from "@/components/common/tuple-card/TupleCardLine.tsx";
import {useFrappeDeleteDoc, useFrappeGetCall, useFrappeGetDoc, useFrappeUpdateDoc} from "frappe-react-hooks";
import {useNavigate, useParams} from "react-router-dom";
import {PRICE_LIST_TAGS} from "@/consts/tag.consts.ts";
import _ from "lodash";
import {dateFormatter} from "@/utils/utils.ts";
import {useConfirmationDialog} from "@/components/hooks/useConfirmationDialog.tsx";
import {toast} from "sonner";
import {Error} from "frappe-js-sdk/lib/frappe_app/types";
import {useObjChange} from "@/components/hooks/useObjChange.ts";
import {useEffect} from "react";
import {useFormikX} from "@/components/hooks/useFormikX.tsx";
import * as Yup from "yup";
import {PRICE_LIST} from "@/consts/methods.consts.ts";
import { htmlSanitizer } from "@/components/libs/libs";

const ViewPriceListPage = () => {
    const {id} = useParams()
    const navigate = useNavigate()

    const {showConfirmationDialog, hideConfirmationDialog} = useConfirmationDialog()

    const {
        data,
        isLoading
    } = useFrappeGetDoc("Price List", id, id ? id : null)
    const {deleteDoc, loading} = useFrappeDeleteDoc({invalidateKeys: [PRICE_LIST_TAGS.PRICE_LIST]})
    const {data: currencyList} = useFrappeGetCall(PRICE_LIST.GET_CURRENCY_LIST)
    const {updateDoc} = useFrappeUpdateDoc({invalidateKeys: [id ?? ""]})

    // const countryList: Array<any> = _.get(data, "countries", [])

    const onUpdateDoc = (values: any) => {
        if (id) {
            toast.promise(updateDoc("Price List", id, values), {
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
        toast.promise(deleteDoc("Price List", id), {
            loading: "Deleting...",
            error: (error: Error) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return htmlSanitizer(err_msg?.message || "An error occurred");
            },
            success() {
                navigate("/app/price-list")
                return "Successfully deleted the price list";
            }
        });
    }
    const formikX = useFormikX({
        initialValues: {},
        validationSchema: Yup.object({
            currency: Yup.string().required("Currency is required"),
            buying: Yup.string().required("Buying is required"),
            selling: Yup.string().required("Selling is required"),
        }),
        onSubmit: values => showConfirmationDialog({
            onConfirm: () => onUpdateDoc(values),
            description: "Are you sure, You want to update this document?"
        })
    })

    const formik = formikX.formik;

    const {isChanged, setInitialObj} = useObjChange(formik.values)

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

    const editableConfigs = {
        currency: {
            formikX,
            name: "currency",
            type: "dropdown",
            options: _.get(currencyList, "message", [])
        } as EditableTupleCardLineDropdownProps,
        buying: {
            formikX,
            name: "buying",
            type: "dropdown",
            options: [
                {label: "Yes", value: 1},
                {label: "No", value: 0}
            ]
        } as EditableTupleCardLineDropdownProps,
        selling: {
            formikX,
            name: "selling",
            type: "dropdown",
            options: [
                {label: "Yes", value: 1},
                {label: "No", value: 0}
            ]
        } as EditableTupleCardLineDropdownProps,
    }

    const pageActions: PageHeaderActions = [
        // {
        //     text: "Print",
        //     onClick: () => {
        //     },
        //     buttonVariant: "secondary"
        // },
        // {
        //     text: "Change Price List Rate",
        //     onClick: () => {
        //     },
        //     buttonVariant: "secondary"
        // },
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
            <PageHeader formik={formik} enableBackButton isLoading={isLoading || loading} title={id ?? "___"} subtitle="Price List"
                        actions={pageActions}/>

            <div className="grid grid-cols-2 gap-3">
                <TupleCard isLoading={isLoading || loading} title="Item Price Information">
                    <TupleCardLine title="Name" value={data?.name}/>
                    <TupleCardLine title="Currency" editableConfig={editableConfigs.currency}
                                   value={formik.values.currency}/>
                    <TupleCardLine title="Buying" editableConfig={editableConfigs.buying} type="badge"
                                   colorSchema={trueFalseColorMapper[formik.values.buying]}
                                   value={trueFalseTypoMapper[formik.values.buying]}/>
                    <TupleCardLine title="Selling" editableConfig={editableConfigs.selling} type="badge"
                                   colorSchema={trueFalseColorMapper[formik.values.selling]}
                                   value={trueFalseTypoMapper[formik.values.selling]}/>
                </TupleCard>

                <TupleCard isLoading={loading || isLoading} title="General Information">
                    {/*<TupleCardLine type="badge" colorSchema={data?.docstatus ? "green" : "yellow"}*/}
                    {/*               title="Document Status" value={data?.docstatus ? "Complete" : "Draft"}/>*/}
                    <TupleCardLine title="Created On" value={dateFormatter(data?.creation)}/>
                    <TupleCardLine title="Modified On" value={dateFormatter(data?.modified)}/>
                    <TupleCardLine title="Owner" value={data?.owner}/>
                    <TupleCardLine title="Modified By" value={data?.modified_by}/>
                </TupleCard>
            </div>

            {/*<Panel title="Country">*/}
            {/*    <CountryListDataTable data={countryList}/>*/}
            {/*</Panel>*/}
        </>
    )
}

const trueFalseTypoMapper: any = {
    0: "No",
    1: "Yes"
}

const trueFalseColorMapper: any = {
    0: "red",
    1: "green"
}

export default ViewPriceListPage