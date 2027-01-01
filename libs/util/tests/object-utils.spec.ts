import {
  JsonBuilder,
  JsonSerializer,
  parseBoolean,
  parseDate,
  parseListSerialized,
  parseNumber,
  parseSetSerialized,
  parseString
} from "../src";
import {None, Some} from "funfix-core";
import {describe, test} from "vitest";

class NameJsonSerializer extends JsonSerializer<string> {

  static instance: NameJsonSerializer = new NameJsonSerializer();

  fromJson(json: any): string {
    return json['name'];
  }

  toJson(value: string, builder: JsonBuilder): object {
    return builder.add(value, 'name').build();
  }

}

describe('ObjectUtils', () => {
  test('parseString should succeed with a string>', t => {
    const result = parseString('Hello World');
    t.expect(result).toEqual(Some('Hello World'));
  });

  test('parseString should succeed with a number', t => {
    const result = parseString(1);
    t.expect(result).toEqual(Some('1'));
  });

  test('parseString should succeed with a boolean', t => {
    const result = parseString(true);
    t.expect(result).toEqual(Some('true'));
  });

  test('parseString should fail with a default', t => {
    const result = parseString(new Date());
    t.expect(result).toEqual(None);
  });

  test('parseNumber should succeed with a string', t => {
    const result = parseNumber('1');
    t.expect(result).toEqual(Some(1));
  });

  test('parseNumber should succeed with a number', t => {
    const result = parseNumber(1);
    t.expect(result).toEqual(Some(1));
  });

  test('parseNumber should succeed with a boolean', t => {
    const result = parseNumber(true);
    t.expect(result).toEqual(Some(1));
  });

  test('parseNumber should fail with a default', t => {
    const result = parseNumber(new Date());
    t.expect(result).toEqual(None);
  });

  test('parseBoolean should succeed with number', t => {
    const result = parseBoolean(1);
    t.expect(result).toEqual(Some(true));
  });

  test('parseBoolean should succeed with boolean', t => {
    const result = parseBoolean(true);
    t.expect(result).toEqual(Some(true));
  });

  test('parseBoolean should succeed with string', t => {
    const result = parseBoolean('true');
    t.expect(result).toEqual(Some(true));
  });

  test('parseBoolean should fail with default', t => {
    const result = parseBoolean(new Date());
    t.expect(result).toEqual(None);
  });

  test('parseDate should succeed with a valid date', t => {
    t.expect(parseDate('2018-06-03').nonEmpty()).toBe(true);
  });

  test('parseDate should fail with an invalid date', t => {
    t.expect(parseDate('garbage').isEmpty()).toBe(true);
    t.expect(parseDate(NaN).isEmpty()).toBe(true);
  });

  test('parseListSerialized should skip null elements', t => {
    const result = parseListSerialized([null, {name: 'world'}], NameJsonSerializer.instance);
    t.expect(result.toArray()).toEqual(['world']);
  });

  test('parseSetSerialized should skip null elements', t => {
    const result = parseSetSerialized([null, {name: 'world'}], NameJsonSerializer.instance);
    t.expect(result.toArray()).toEqual(['world']);
  });
});
