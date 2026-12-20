import assert from "node:assert/strict";
import { test } from "node:test";
import { canCallBack } from "../src/lib/callablePhone.ts";

test("numbers people really have are accepted", () => {
	for (const phone of [
		"+421917089618",
		"+421905123456",
		"+421950123456",
		"+421556123456",
		"+421221234567",
		"+380973737240",
		"+380501234567",
		"+420602123456",
		"+420221234567",
		"+4915112345678",
		"+49301234567",
		"+436641234567",
		"+33612345678",
		"+48501234567",
		"+12025550143",
	]) {
		assert.equal(canCallBack(phone), true, phone);
	}
});

test("a local number of another country does not pass as a Slovak one", () => {
	// 097, 067, 050, 063 в Україні, 602 і 777 в Чехії, 06 у Франції, 501 у Польщі
	for (const local of ["973737240", "671234567", "501234567", "631234567", "602123456", "777123456", "612345678", "170123456"]) {
		assert.equal(canCallBack(`+421${local}`), false, local);
	}
});

test("empty and unfinished numbers are refused", () => {
	for (const phone of [undefined, "", "+421", "+42191708961", "+4219170896180", "+999123456789"]) {
		assert.equal(canCallBack(phone), false, String(phone));
	}
});
