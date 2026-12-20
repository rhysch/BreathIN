FROM golang:1.27.5-alpine AS build
WORKDIR /src
COPY go.mod main.go ./
COPY planner ./planner
COPY web ./web
RUN CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -trimpath -ldflags="-s -w" -o /server .
# SAM local invokes shell commands while preparing its runtime image.
FROM debian:bookworm-slim
RUN test -x /bin/sh
COPY --from=public.ecr.aws/awsguru/aws-lambda-adapter:1.1.0 /lambda-adapter /opt/extensions/lambda-adapter
COPY --from=build /server /server
ENV AWS_LWA_PORT=8090
ENTRYPOINT ["/server"]
