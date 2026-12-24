import io
import unittest
import zipfile

from tools.fetch_schedule import extract_workbooks


def workbook():
    stream = io.BytesIO()
    with zipfile.ZipFile(stream, "w") as archive:
        archive.writestr("xl/workbook.xml", "<workbook/>")
        archive.writestr(
            "docProps/core.xml",
            "<cp:coreProperties xmlns:cp='urn:core' "
            "xmlns:dcterms='http://purl.org/dc/terms/'>"
            "<dcterms:modified>2026-12-24T10:00:00Z</dcterms:modified>"
            "</cp:coreProperties>",
        )
    return stream.getvalue()


def schedule_archive(files):
    stream = io.BytesIO()
    with zipfile.ZipFile(stream, "w") as archive:
        for name, content in files.items():
            archive.writestr(name, content)
    return stream.getvalue()


class ScheduleSourceTests(unittest.TestCase):
    def test_extracts_spk_and_crk_workbooks_from_nested_paths(self):
        result = extract_workbooks(
            schedule_archive(
                {
                    "2026/Расписание СПК.xlsx": workbook(),
                    "2026/Расписание ЦРК.xlsx": workbook(),
                    "notes.txt": "ignored",
                }
            )
        )
        self.assertEqual(set(result), {"schedule.xlsx", "rasp_crk.xlsx"})
        self.assertEqual(result["schedule.xlsx"]["modified"], "2026-12-24T10:00:00Z")

    def test_single_unlabelled_workbook_is_treated_as_spk(self):
        result = extract_workbooks(schedule_archive({"table.xlsx": workbook()}))
        self.assertEqual(set(result), {"schedule.xlsx"})

    def test_rejects_ambiguous_workbooks(self):
        with self.assertRaisesRegex(ValueError, "Cannot identify multiple"):
            extract_workbooks(
                schedule_archive({"first.xlsx": workbook(), "second.xlsx": workbook()})
            )

    def test_rejects_archive_without_workbooks(self):
        with self.assertRaisesRegex(ValueError, "No valid XLSX"):
            extract_workbooks(schedule_archive({"readme.txt": "schedule"}))


if __name__ == "__main__":
    unittest.main()
