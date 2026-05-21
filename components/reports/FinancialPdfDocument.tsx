import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";
import type { FinancialSummary } from "@/lib/export";

const styles = StyleSheet.create({
  page: { padding: 40, fontSize: 11, fontFamily: "Helvetica" },
  title: { fontSize: 18, marginBottom: 8, fontWeight: "bold" },
  subtitle: { fontSize: 10, color: "#666", marginBottom: 24 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  label: { fontWeight: "bold" },
  sectionTitle: { fontSize: 14, marginTop: 24, marginBottom: 12, fontWeight: "bold" },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#f3f4f6",
    padding: 8,
    fontWeight: "bold",
  },
  tableRow: { flexDirection: "row", padding: 8, borderBottomWidth: 1, borderBottomColor: "#eee" },
  colName: { width: "40%" },
  colPassport: { width: "35%" },
  colAmount: { width: "25%", textAlign: "right" },
});

function formatInr(n: number) {
  return `Rs. ${n.toLocaleString("en-IN")}`;
}

export function FinancialPdfDocument({
  summary,
}: {
  summary: FinancialSummary & { generatedAt: string };
}) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.title}>Financial Summary Report</Text>
        <Text style={styles.subtitle}>
          Generated {new Date(summary.generatedAt).toLocaleString("en-IN")}
        </Text>

        <View style={styles.row}>
          <Text style={styles.label}>Total Received</Text>
          <Text>{formatInr(summary.totalReceived)}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Total Expenses</Text>
          <Text>{formatInr(summary.totalExpenses)}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Balance</Text>
          <Text>{formatInr(summary.balance)}</Text>
        </View>

        <Text style={styles.sectionTitle}>Per-candidate expenses</Text>
        <View style={styles.tableHeader}>
          <Text style={styles.colName}>Name</Text>
          <Text style={styles.colPassport}>Passport</Text>
          <Text style={styles.colAmount}>Total</Text>
        </View>
        {summary.candidates.map((c, i) => (
          <View key={i} style={styles.tableRow}>
            <Text style={styles.colName}>{c.name}</Text>
            <Text style={styles.colPassport}>{c.passportNumber}</Text>
            <Text style={styles.colAmount}>{formatInr(c.expenseTotal)}</Text>
          </View>
        ))}
      </Page>
    </Document>
  );
}
