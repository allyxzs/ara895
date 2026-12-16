.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara895 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara895 demo

grafico:
	./bin/ara895 grafico assets/grafico.svg

serve:
	./bin/ara895 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara895 grafico /tmp/ara895-grafico-check.svg
	diff assets/grafico.svg /tmp/ara895-grafico-check.svg
	./bin/ara895 demo > /dev/null

clean:
	rm -rf node_modules dist
