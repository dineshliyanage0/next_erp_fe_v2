import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { FC } from "react";

interface IProps {
    data: Array<any>

}
const DipReadingLineChart: FC<IProps> = ({ data }) => {

    return (
        <>
            <ResponsiveContainer width="100%" height="100%">
                <LineChart width={500} height={300} data={data} className="p-3">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="warehouse" padding={{ left: 30, right: 30 }} />
                    <YAxis
                        label={{ value: 'Tank Volume (Liters)', angle: -90, position: 'insideLeft', offset: -10, dy: 80 }}
                    />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="dip_reading" name="Dip Reading" stroke="#8884d8" activeDot={{ r: 8 }} />
                    <Line type="monotone" dataKey="book_reading" name="Book Reading" stroke="#82ca9d" />
                </LineChart>
            </ResponsiveContainer>
        </>
    )
}

export default DipReadingLineChart