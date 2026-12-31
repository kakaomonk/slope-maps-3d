// Java version of update_moonstone.py. Same page, same output, same checks.
// Run with Java 17 or newer, no libraries needed:  java updater/UpdateMoonstone.java
import java.net.URI;
import java.net.http.*;
import java.nio.file.*;
import java.time.*;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.regex.*;

public class UpdateMoonstone {
    static final String URL = "https://www.mountstlouis.com/status/";
    static final int NIGHT_FROM = 16; // from 4 pm Toronto time, use the night skiing tables

    static String text(String html) {
        html = html.replaceAll("(?is)<(script|style|svg).*?</\\1>", " ")
                .replaceAll("(?i)<img[^>]*\\balt=\"([^\"]*)\"[^>]*>", " $1 ").replaceAll("<[^>]+>", " ");
        html = Pattern.compile("&#(x?)([0-9a-fA-F]+);").matcher(html).replaceAll(m ->
                Matcher.quoteReplacement(Character.toString(Integer.parseInt(m.group(2), m.group(1).isEmpty() ? 10 : 16))));
        html = html.replace("&rsquo;", "’").replace("&nbsp;", " ").replace("&ndash;", "–").replace("&quot;", "\"").replace("&lt;", "<").replace("&gt;", ">").replace("&amp;", "&");
        return html.replaceAll("[\\s\\u00a0]+", " ").strip();
    }

    static List<String> all(String regex, String s) {
        return Pattern.compile("(?is)" + regex).matcher(s).results().map(m -> m.group(1)).toList();
    }

    /** Keys are "day/run", "night/lift" and so on; values map a name to 1 (open) or 0. */
    static Map<String, Map<String, Integer>> parse(String html) {
        var found = new HashMap<String, Map<String, Integer>>();
        String part = "day";
        var m = Pattern.compile("(?is)<h[1-6][^>]*>(.*?)</h[1-6]>|<table[^>]*>(.*?)</table>").matcher(html);
        while (m.find()) {
            if (m.group(2) == null) {
                String head = text(m.group(1)).toLowerCase();
                if (head.matches("(day|night)( skiing)?")) part = head.split(" ")[0];
                continue;
            }
            var rows = all("<tr[^>]*>(.*?)</tr>", m.group(2)).stream()
                    .map(r -> all("<t[dh][^>]*>(.*?)</t[dh]>", r).stream().map(UpdateMoonstone::text).toList()).toList();
            if (rows.isEmpty() || rows.get(0).size() < 2 || !rows.get(0).get(1).equalsIgnoreCase("status")) continue;
            String kind = rows.get(0).get(0).toLowerCase();
            if (!Set.of("run", "lift", "park").contains(kind)) continue;
            for (var cells : rows.subList(1, rows.size())) {
                if (cells.size() < 2) continue;
                var state = Pattern.compile("(?i)\\b(open|closed)\\b").matcher(cells.get(1));
                String name = cells.get(0).replaceAll("(?i)\\s+groomed$", "");
                if (!name.isEmpty() && state.find())
                    found.computeIfAbsent(part + "/" + kind, k -> new LinkedHashMap<>()).put(name, state.group(1).equalsIgnoreCase("open") ? 1 : 0);
            }
        }
        return found;
    }

    static String q(String s) { return "\"" + s.replace("\\", "\\\\").replace("\"", "\\\"") + "\""; }
    static String row(String name, int open) { return "  [" + q(name) + ", " + open + "]"; }
    static String count(Map<String, Integer> m) { return "[" + m.values().stream().mapToInt(i -> i).sum() + ", " + m.size() + "]"; }

    static String build(String html, Instant now) {
        var found = parse(html);
        var none = Map.<String, Integer>of();
        boolean night = now.atZone(ZoneId.of("America/Toronto")).getHour() >= NIGHT_FROM && found.getOrDefault("night/run", none).size() >= 25;
        String p = night ? "night/" : "day/";
        var runs = found.getOrDefault(p + "run", none);
        var lifts = found.getOrDefault(p + "lift", none);
        var parks = found.getOrDefault(p + "park", none);
        if (runs.size() < 25 || lifts.size() < 8)
            throw new IllegalStateException("page layout changed? found " + runs.size() + " runs and " + lifts.size() + " lifts");
        // The map and the resort name a few things differently.
        var runRows = new ArrayList<String>();
        runs.forEach((n, s) -> runRows.add(row(n.equals("Yodler") ? "Yodler Mountain" : n, s)));
        parks.forEach((n, s) -> runRows.add(row(n, s)));
        var liftRows = new ArrayList<String>();
        lifts.forEach((n, s) -> { if (!n.startsWith("Kinder")) liftRows.add(row(n, s)); });
        liftRows.add(row("Kinder Carpet", lifts.entrySet().stream().anyMatch(e -> e.getKey().startsWith("Kinder") && e.getValue() == 1) ? 1 : 0));
        var base = Pattern.compile("(?i)base depth:?\\s*([\\d.]+(?:\\s*[-–]\\s*[\\d.]+)?\\s*cm)").matcher(text(html));
        return "{\n \"t\": " + q(now.truncatedTo(ChronoUnit.SECONDS).toString()) + ",\n \"base\": " + (base.find() ? q(base.group(1)) : "null") + ",\n \"src\": " + q(URL)
                + ",\n \"tot\": {\"runs\": " + count(runs) + ", \"lifts\": " + count(lifts) + "},\n \"runs\": [\n"
                + String.join(",\n", runRows) + "\n ],\n \"lifts\": [\n" + String.join(",\n", liftRows) + "\n ]\n}\n";
    }

    public static void main(String[] args) {
        try {
            var client = HttpClient.newBuilder().followRedirects(HttpClient.Redirect.NORMAL).connectTimeout(Duration.ofSeconds(30)).build();
            var req = HttpRequest.newBuilder(URI.create(URL)).timeout(Duration.ofSeconds(30)).header("User-Agent", "slope-maps-3d status updater (personal, hourly)").build();
            var res = client.send(req, HttpResponse.BodyHandlers.ofString());
            if (res.statusCode() != 200) throw new IllegalStateException("HTTP " + res.statusCode());
            Files.writeString(Path.of("moonstone.json"), build(res.body(), Instant.now()));
            System.out.println("moonstone.json updated");
        } catch (Exception e) {
            System.err.println("Status not updated: " + e.getMessage());
            System.exit(1);
        }
    }
}
