import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import useIsLoading from "@/components/hooks/useIsLoading.ts";
import { useRequestData } from "@/components/hooks/useRequestData.tsx";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters.tsx";
import { SERVICE_MGT_TAGS } from "@/consts/tag.consts.ts";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { useFrappeGetCall, useFrappeGetDocList } from "frappe-react-hooks";
import { useNavigate } from "react-router-dom";
import { VEHICLE_TYPE_LIST } from "../data";
import { VEHICLE } from "@/consts/methods.consts";
import { get } from "lodash";

const initialArgs = {
    limit: 15,
    orderBy: {
        field: 'creation',
        order: 'desc',
    },
}

const VehicleListDataTable = () => {
    const { payload, setRequestData } = useRequestData();
    const navigate = useNavigate();
    const { linkHandler, sortHandler } = useCustomTable()

    const { data: _data, isLoading, isValidating } = useFrappeGetCall(
        VEHICLE.GET_LIST,
        { filters: payload.args },
        payload.swrKey
    )

    const data = get(_data, 'message', []) || []
    const loading: boolean = useIsLoading(isLoading, isValidating)

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Reg No',
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        navigate(ctx.row.getValue("name"))
                    }
                })
            }
        },
        {
            accessorKey: "custom_type",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Type',
                })
            },
        },
        {
            accessorKey: "model",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Model',
                })
            },
        },
        {
            accessorKey: "make",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Manufacturer',
                })
            },
        },
        {
            accessorKey: "custom_ownership",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Owner',
                })
            },
            cell(ctx) {
                if (ctx.row.getValue("custom_ownership") === null) return "N/A";
                return linkHandler({
                    context: ctx,
                    accessorKey: "custom_ownership",
                    onClick: () => {
                        navigate(`/app/customer/${ctx.row.getValue("custom_ownership")}`)
                    }
                })
            }
        },
        {
            accessorKey: "last_odometer",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Odometer',
                    align: "end"
                })

            },
            cell(ctx) {
                return <div className="text-right">{ctx.row.getValue("last_odometer") + " km"}</div>
            }
        },

    ]

    const formik = useFormik({
        initialValues: {
            item_group: null,
            name: null
        },
        onSubmit: () => {
        },
    })

    const tableFilters: CustomTableFilterType[] = [
        {
            label: "Name",
            fieldName: "name",
            filterCondition: ["name", "like"],
            element: <FormInput placeholder="Name" formik={formik} name="name" />
        },
        {
            label: "Owner",
            fieldName: "custom_ownership",
            filterCondition: ["custom_ownership", "like"],
            element: <FormInput placeholder="Owner" formik={formik} name="custom_ownership" />
        },
        {
            label: "Type",
            fieldName: "custom_type",
            filterCondition: ["custom_type", "="],
            element: <FormDropDown options={VEHICLE_TYPE_LIST} placeholder="Type" formik={formik} name="custom_type" />
        }
    ]

    return (
        <>
            <CustomTable
                containerClassName="overflow-y-auto max-h-[calc(100vh-255px)]"
                virtualized
                filterConfig={{
                    initialArgs,
                    filterFormik: formik,
                    filters: tableFilters,
                    swrKeyPrefix: SERVICE_MGT_TAGS.GET_VEHICLE_LIST,
                    setRequestData
                }}
                isLoading={loading} columns={columns} data={data || []} />
        </>
    )
}

export default VehicleListDataTable