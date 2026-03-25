import { DASHBOARD } from "@/consts/methods.consts.ts";
import { DASHBOARD_TAGS } from "@/consts/tag.consts.ts";
import { useFrappeGetCall } from "frappe-react-hooks";
import _ from "lodash";
import { Loader } from "lucide-react";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from "recharts";

export function Overview() {

    const {
        data,
        isLoading
    } = useFrappeGetCall(DASHBOARD., {}, DASHBOARD_TAGS.WAREHOUSE_WISE_STOCK_VALUE)
    const tableData = _.get(data, "message", [])

    return (
        <>
            {isLoading ?
                <div className="flex justify-center items-center">
                    <Loader className="mx-auto animate-spin" />
                </div>
                :
                <ResponsiveContainer width="100%" height={350}>
                    <BarChart data={tableData}>
                        <XAxis
                            dataKey="warehouse"
                            stroke="#334155"
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                        />
                        <YAxis
                            stroke="#334155"
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                        />
                        <Bar
                            dataKey="value"
                            fill="#334155"
                            radius={[4, 4, 0, 0]}
                            className="fill-primary"
                        />
                    </BarChart>
                </ResponsiveContainer>}
        </>
    )
}
